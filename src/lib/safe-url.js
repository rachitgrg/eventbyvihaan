// URL allow-lists for content that admins can edit. Used by the admin UI and
// again at build time (scripts/fetch-content.mjs), so a compromised admin
// account still can't inject `javascript:` links into the public site.

/** https:// URLs only (social profiles, external links). */
export function safeHttpsUrl(value) {
  if (typeof value !== 'string' || !value) return ''
  try {
    const url = new URL(value.trim())
    return url.protocol === 'https:' ? url.href : ''
  } catch {
    return ''
  }
}

/** Media reference: an https URL, a /media/... path, or an optimized-image key like "services/baraat". */
export function safeMediaRef(value) {
  if (typeof value !== 'string' || !value) return ''
  const v = value.trim()
  if (/^[a-z0-9-]+(\/[a-z0-9-]+)*$/.test(v)) return v
  if (/^\/media\/[\w\-./]+$/.test(v) && !v.includes('..')) return v
  return safeHttpsUrl(v)
}
