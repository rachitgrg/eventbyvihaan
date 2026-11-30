import { imageUrl as url, media } from '../lib/media'

/**
 * Responsive AVIF/WebP image from public/media/img/.
 * `name` is the manifest key, e.g. "services/baraat". Always sets width/height
 * (from the original) so the browser reserves space and nothing shifts.
 * Full URLs (admin uploads) render as a plain lazy <img>.
 */
export default function Picture({ name, alt, sizes = '100vw', className, priority = false, eager = false }) {
  const meta = media[name]
  const loading = priority || eager ? 'eager' : 'lazy'
  if (!meta) {
    // Uploaded via the admin (Supabase Storage URL) — no responsive sizes available.
    if (/^(https:\/\/|\/)/.test(name)) {
      return <img className={className} src={name} alt={alt} loading={loading} decoding="async" />
    }
    return null
  }
  const srcSet = (ext) => meta.widths.map((w) => `${url(name, w, ext)} ${w}w`).join(', ')

  return (
    <picture>
      <source type="image/avif" srcSet={srcSet('avif')} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet('webp')} sizes={sizes} />
      <img
        className={className}
        src={url(name, meta.widths.at(-1), 'webp')}
        width={meta.width}
        height={meta.height}
        alt={alt}
        sizes={sizes}
        loading={loading}
        fetchPriority={priority ? 'high' : undefined}
        decoding={priority ? 'sync' : 'async'}
      />
    </picture>
  )
}
