// POST /api/publish — rebuilds the static site so admin content changes go live.
// Requires a Supabase session that is (1) valid, (2) MFA-verified (aal2) and
// (3) listed in admin_users. All three are checked here on the server.
import { createClient } from '@supabase/supabase-js'
import { allowedOrigin, env, jwtClaims, send } from './_lib/http.js'

export default async function handler(req, res) {
  try {
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST')
      return send(res, 405, { error: 'Method not allowed' })
    }
    if (req.headers.origin && !allowedOrigin(req)) {
      console.warn('publish: rejected disallowed origin')
      return send(res, 403, { error: 'Not authorised.' })
    }

    const supabaseUrl = env('SUPABASE_URL')
    const serviceKey = env('SUPABASE_SERVICE_ROLE_KEY')
    const hook = env('VERCEL_DEPLOY_HOOK_URL')
    if (!supabaseUrl || !serviceKey || !hook) {
      console.error('publish: server is missing required environment variables')
      return send(res, 503, { error: 'Publishing is not configured.' })
    }

    const match = /^Bearer ([\w-]+\.[\w-]+\.[\w-]+)$/.exec(req.headers.authorization || '')
    if (!match) {
      console.warn('publish: rejected missing or malformed bearer token')
      return send(res, 401, { error: 'Please sign in again.' })
    }
    const token = match[1]

    const db = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } })

    // 1. Ask Supabase Auth to validate the token (signature, expiry, revoked sessions).
    const { data: userData, error: userError } = await db.auth.getUser(token)
    if (userError || !userData?.user) {
      console.warn('publish: rejected invalid session token')
      return send(res, 401, { error: 'Please sign in again.' })
    }

    // 2. The token is now known to be genuine, so its claims can be trusted.
    if (jwtClaims(token).aal !== 'aal2') {
      console.warn(`publish: rejected non-aal2 session for ${userData.user.id}`)
      return send(res, 403, { error: 'Two-factor verification required.' })
    }

    // 3. Must be an administrator.
    const { data: admin, error: adminError } = await db
      .from('admin_users')
      .select('user_id')
      .eq('user_id', userData.user.id)
      .maybeSingle()
    if (adminError) throw new Error(`admin lookup failed: ${adminError.code}`)
    if (!admin) {
      console.warn(`publish: rejected non-admin user ${userData.user.id}`)
      return send(res, 403, { error: 'Not authorised.' })
    }

    let r
    try {
      r = await fetch(hook, { method: 'POST', signal: AbortSignal.timeout(10000) })
    } catch {
      // Never propagate fetch error message: it may contain the secret deploy hook URL.
      throw new Error('deploy hook network error')
    }
    if (!r.ok) throw new Error(`deploy hook responded ${r.status}`)

    console.log(`publish: triggered by ${userData.user.id}`)
    return send(res, 200, { ok: true })
  } catch (err) {
    console.error('publish failed:', err?.message)
    return send(res, 500, { error: 'Publishing failed. Please try again in a minute.' })
  }
}
