// POST /api/inquiry — the only way leads get into the database.
// Validate → honeypot → Turnstile → rate limit → insert (service role) → alerts.
// Errors returned to the browser are deliberately generic.
import { createClient } from '@supabase/supabase-js'
import { buildLeadEmail, clientIp, hashIp, inquirySchema, oneLine, toRow } from './_lib/lead.js'

const RATE_LIMIT = 5
const RATE_WINDOW_MS = 10 * 60 * 1000

const env = (name) => process.env[name] || ''

function send(res, status, body) {
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.status(status).send(JSON.stringify(body))
}

const GENERIC = 'Something went wrong. Please try again, or message us on WhatsApp.'

function allowedOrigin(req) {
  const origin = req.headers.origin
  if (!origin) return false
  const allowed = new Set(
    [env('SITE_URL'), ...env('EXTRA_ALLOWED_ORIGINS').split(',')]
      .map((u) => u.trim().replace(/\/+$/, ''))
      .filter(Boolean),
  )
  // Same host as the request (covers Vercel preview URLs)
  if (req.headers.host && origin === `https://${req.headers.host}`) return true
  if (process.env.VERCEL_ENV !== 'production' && /^http:\/\/localhost:\d+$/.test(origin)) return true
  return allowed.has(origin)
}

async function verifyTurnstile(token, ip) {
  const secret = env('TURNSTILE_SECRET_KEY')
  if (!secret || !token) return false
  const body = new URLSearchParams({ secret, response: token, remoteip: ip })
  const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body,
    signal: AbortSignal.timeout(8000),
  })
  if (!r.ok) return false
  const result = await r.json()
  return result.success === true
}

async function sendEmail(row) {
  const key = env('RESEND_API_KEY')
  const to = env('LEAD_ALERT_EMAIL')
  if (!key || !to) return
  const adminUrl = env('SITE_URL') ? `${env('SITE_URL').replace(/\/+$/, '')}/admin/` : ''
  const { subject, html, text } = buildLeadEmail(row, adminUrl)
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env('LEAD_FROM_EMAIL') || 'Website <onboarding@resend.dev>',
      to: to.split(',').map((s) => s.trim()),
      reply_to: row.email,
      subject,
      html,
      text,
    }),
    signal: AbortSignal.timeout(8000),
  })
  if (!r.ok) throw new Error(`Resend responded ${r.status}`)
}

async function sendTelegram(row) {
  if (env('TELEGRAM_ALERTS') !== 'true') return
  const token = env('TELEGRAM_BOT_TOKEN')
  const chatId = env('TELEGRAM_CHAT_ID')
  if (!token || !chatId) return
  // Plain text (no parse_mode) so user input can't inject formatting or links.
  const text = [
    'New website enquiry',
    `${oneLine(row.name, 100)} — ${row.event_type}`,
    row.phone,
    row.email,
    row.event_date && `Date: ${row.event_date}`,
    row.city && `City: ${oneLine(row.city, 80)}`,
  ]
    .filter(Boolean)
    .join('\n')
  const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
    signal: AbortSignal.timeout(8000),
  })
  if (!r.ok) throw new Error(`Telegram responded ${r.status}`)
}

export default async function handler(req, res) {
  try {
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST')
      return send(res, 405, { error: 'Method not allowed' })
    }
    if (!String(req.headers['content-type'] || '').startsWith('application/json')) {
      return send(res, 415, { error: GENERIC })
    }
    if (!allowedOrigin(req)) return send(res, 403, { error: GENERIC })

    const supabaseUrl = env('SUPABASE_URL')
    const serviceKey = env('SUPABASE_SERVICE_ROLE_KEY')
    const salt = env('IP_HASH_SALT')
    if (!supabaseUrl || !serviceKey || !salt || !env('TURNSTILE_SECRET_KEY')) {
      console.error('inquiry: server is missing required environment variables')
      return send(res, 503, { error: GENERIC })
    }

    const parsed = inquirySchema.safeParse(req.body ?? {})
    if (!parsed.success) {
      const fields = [...new Set(parsed.error.issues.map((i) => String(i.path[0] ?? '')))].filter(Boolean)
      return send(res, 400, { error: 'Please check the highlighted fields.', fields })
    }
    const data = parsed.data

    // Honeypot filled → pretend it worked so bots learn nothing.
    if (data.website) return send(res, 200, { ok: true })

    const ip = clientIp(req)
    if (!(await verifyTurnstile(data.turnstileToken, ip))) {
      return send(res, 403, { error: 'We could not verify you are human. Please try again.' })
    }

    const db = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } })
    const ipHash = hashIp(ip, salt)

    const since = new Date(Date.now() - RATE_WINDOW_MS).toISOString()
    const { count, error: countError } = await db
      .from('inquiries')
      .select('id', { count: 'exact', head: true })
      .eq('ip_hash', ipHash)
      .gte('created_at', since)
    if (countError) throw new Error(`rate-limit query failed: ${countError.code}`)
    if ((count ?? 0) >= RATE_LIMIT) {
      res.setHeader('Retry-After', String(RATE_WINDOW_MS / 1000))
      return send(res, 429, { error: 'Too many enquiries from your connection. Please try again in a few minutes.' })
    }

    const row = toRow(data, { ipHash, userAgent: req.headers['user-agent'] })
    const { error: insertError } = await db.from('inquiries').insert(row)
    if (insertError) throw new Error(`insert failed: ${insertError.code}`)

    // The lead is safe in the database; alert failures are logged, not surfaced.
    const alerts = await Promise.allSettled([sendEmail(row), sendTelegram(row)])
    for (const a of alerts) if (a.status === 'rejected') console.error('inquiry alert failed:', a.reason?.message)

    return send(res, 200, { ok: true })
  } catch (err) {
    // Log the message only — never request bodies (personal data) or stack traces to the client.
    console.error('inquiry failed:', err?.message)
    return send(res, 500, { error: GENERIC })
  }
}
