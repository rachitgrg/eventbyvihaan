export const env = (name) => process.env[name] || ''

/** JSON response that is never cached. */
export function send(res, status, body) {
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.status(status).send(JSON.stringify(body))
}

/** Decodes a JWT payload WITHOUT verifying it — only call after the token was verified. */
export function jwtClaims(token) {
  try {
    const part = String(token).split('.')[1] || ''
    return JSON.parse(Buffer.from(part, 'base64url').toString('utf8'))
  } catch {
    return {}
  }
}

/** Allow-listed origin check; allows localhost only in local development (never preview/production). */
export function allowedOrigin(req) {
  const origin = req.headers.origin
  if (!origin) return false
  const allowed = new Set(
    [
      env('SITE_URL'),
      ...env('EXTRA_ALLOWED_ORIGINS').split(','),
      env('VERCEL_URL') && `https://${env('VERCEL_URL')}`,
      env('VERCEL_BRANCH_URL') && `https://${env('VERCEL_BRANCH_URL')}`,
      env('VERCEL_PROJECT_PRODUCTION_URL') && `https://${env('VERCEL_PROJECT_PRODUCTION_URL')}`,
    ]
      .map((u) => u.trim().replace(/\/+$/, ''))
      .filter(Boolean),
  )
  if (allowed.has(origin)) return true
  if (req.headers.host && origin === `https://${req.headers.host}`) return true
  const isLocalDev = env('VERCEL_ENV') === 'development' || (!env('VERCEL_ENV') && process.env.NODE_ENV !== 'production')
  return isLocalDev && /^http:\/\/localhost:\d+$/.test(origin)
}
