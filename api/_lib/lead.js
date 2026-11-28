// Pure, dependency-light helpers for the enquiry endpoint (unit-tested in tests/).
import { createHash } from 'node:crypto'
import { createRequire } from 'node:module'
import { z } from 'zod'

const require = createRequire(import.meta.url)
// Same option lists the form renders, so client and server can't drift apart.
const formOptions = require('../../src/content/form.json')

/** Strip spaces/dashes/brackets and return +91XXXXXXXXXX, or null if not an Indian mobile. */
export function normalizeIndianPhone(input) {
  const digits = String(input).replace(/[\s\-().]/g, '')
  const m = /^(?:\+?91|0)?([6-9]\d{9})$/.exec(digits)
  return m ? `+91${m[1]}` : null
}

const optionalChoice = (choices) => z.union([z.literal(''), z.enum(choices)]).optional().default('')
const text = (max) => z.string().trim().max(max).refine((v) => !v.includes('\0'), 'Invalid characters')

const isoDate = z
  .string()
  .trim()
  .refine((v) => v === '' || /^\d{4}-\d{2}-\d{2}$/.test(v), 'Invalid date')
  .refine((v) => {
    if (v === '') return true
    const d = new Date(`${v}T00:00:00Z`)
    if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== v) return false
    const now = Date.now()
    return d.getTime() > now - 2 * 864e5 && d.getTime() < now + 5 * 365 * 864e5
  }, 'Date must be in the next few years')

export const inquirySchema = z
  .object({
    name: text(100).min(1),
    phone: text(20).min(10).transform((v, ctx) => {
      const phone = normalizeIndianPhone(v)
      if (!phone) ctx.addIssue({ code: 'custom', message: 'Enter a valid Indian mobile number' })
      return phone ?? z.NEVER
    }),
    email: z.union([z.literal(''), text(254).pipe(z.email())]).optional().default(''),
    eventType: z.enum(formOptions.eventTypes),
    eventDate: isoDate.optional().default(''),
    city: text(80).optional().default(''),
    guests: optionalChoice(formOptions.guestRanges),
    budget: optionalChoice(formOptions.budgetRanges),
    message: text(2000).optional().default(''),
    consent: z.literal(true),
    // Honeypot: a hidden field humans never fill. Checked separately so bots get a fake success.
    website: z.string().max(200).optional().default(''),
    turnstileToken: z.string().max(2048).optional().default(''),
  })
  .strict()

/** One-way, salted IP hash for rate limiting without storing the IP. */
export function hashIp(ip, salt) {
  return createHash('sha256').update(`${salt}:${ip}`).digest('hex')
}

/** Prefer Vercel's platform-set edge IP headers before falling back to x-forwarded-for. */
export function clientIp(req) {
  const first = (v) => (Array.isArray(v) ? v[0] : v || '').split(',')[0].trim()
  return (
    first(req.headers['x-vercel-forwarded-for']) ||
    first(req.headers['x-real-ip']) ||
    first(req.headers['x-forwarded-for']) ||
    req.socket?.remoteAddress ||
    'unknown'
  )
}

export function escapeHtml(value) {
  return String(value ?? '').replace(
    /[&<>"'`=/]/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;', '=': '&#61;', '/': '&#47;' })[c],
  )
}

/** Single-line, length-capped text for headers like an email subject. */
export const oneLine = (value, max = 120) => String(value ?? '').replace(/[\r\n\t]+/g, ' ').slice(0, max)

const FIELDS = [
  ['Name', 'name'],
  ['Phone', 'phone'],
  ['Email', 'email'],
  ['Event', 'event_type'],
  ['Date', 'event_date'],
  ['City / venue', 'city'],
  ['Guests', 'guests'],
  ['Budget', 'budget'],
  ['Message', 'message'],
]

/** Alert email for the team. Every user value is HTML-escaped. */
export function buildLeadEmail(row, adminUrl) {
  const rows = FIELDS.filter(([, key]) => row[key])
    .map(
      ([label, key]) =>
        `<tr><th align="left" style="padding:6px 12px 6px 0;color:#57534e;font-weight:500;vertical-align:top">${label}</th>` +
        `<td style="padding:6px 0;white-space:pre-wrap">${escapeHtml(row[key])}</td></tr>`,
    )
    .join('')
  const wa = `https://wa.me/${row.phone.replace(/\D/g, '')}`
  const html = `<!doctype html><html><body style="font-family:Arial,sans-serif;color:#1c1917">
<h2 style="font-weight:500">New enquiry from the website</h2>
<table cellspacing="0" cellpadding="0">${rows}</table>
<p style="margin-top:20px">
  <a href="tel:${escapeHtml(row.phone)}">Call</a> ·
  <a href="${escapeHtml(wa)}">WhatsApp</a>${row.email ? ` · <a href="mailto:${escapeHtml(row.email)}">Email</a>` : ''}${adminUrl ? ` · <a href="${escapeHtml(adminUrl)}">Open in admin</a>` : ''}
</p></body></html>`
  const textBody = FIELDS.filter(([, key]) => row[key])
    .map(([label, key]) => `${label}: ${row[key]}`)
    .join('\n')
  return {
    subject: oneLine(`New enquiry: ${row.name} — ${row.event_type}${row.event_date ? `, ${row.event_date}` : ''}`),
    html,
    text: `New enquiry from the website\n\n${textBody}`,
  }
}

/** Validated form data → database row. */
export function toRow(data, { ipHash, userAgent, now = new Date() }) {
  return {
    name: data.name,
    phone: data.phone,
    email: data.email || null,
    event_type: data.eventType,
    event_date: data.eventDate || null,
    city: data.city || null,
    guests: data.guests || null,
    budget: data.budget || null,
    message: data.message || null,
    consent_at: now.toISOString(),
    ip_hash: ipHash,
    user_agent: oneLine(userAgent, 300) || null,
    source: 'website',
  }
}
