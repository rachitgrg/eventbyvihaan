export const env = (name) => process.env[name] || ''

/** JSON response that is never cached. */
export function send(res, status, body) {
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.status(status).send(JSON.stringify(body))
}

/** Decodes a JWT payload WITHOUT verifying it — only call after the token was verified. */
export function jwtClaims(token) {
  const part = String(token).split('.')[1] || ''
  return JSON.parse(Buffer.from(part, 'base64url').toString('utf8'))
}
