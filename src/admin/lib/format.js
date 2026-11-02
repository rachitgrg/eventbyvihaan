export const STATUSES = ['new', 'contacted', 'quoted', 'booked', 'lost']

const dateTime = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
const dateOnly = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' })

export const fmtDateTime = (iso) => (iso ? dateTime.format(new Date(iso)) : '—')
export const fmtDate = (isoDate) => (isoDate ? dateOnly.format(new Date(`${isoDate}T00:00:00`)) : '—')

/** ISO timestamp → value for <input type="datetime-local"> in local time. */
export function toLocalInput(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export const fromLocalInput = (value) => (value ? new Date(value).toISOString() : null)

export const waLink = (phone) => `https://wa.me/${String(phone).replace(/\D/g, '')}`

/** Preview URL for an image reference (optimized key, /media path or full URL). */
export function previewUrl(ref) {
  if (!ref) return ''
  if (/^https:\/\//.test(ref) || ref.startsWith('/')) return ref
  return `/media/img/${ref}-400.webp`
}
