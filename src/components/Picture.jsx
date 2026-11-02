import { imageUrl as url, media } from '../lib/media'

/**
 * Responsive AVIF/WebP image from scripts/optimize-media.mjs output.
 * `name` is the manifest key, e.g. "services/baraat". Always sets width/height
 * (from the original) so the browser reserves space and nothing shifts.
 * Full URLs (admin uploads) render as a plain lazy <img>.
 */
export default function Picture({ name, alt, sizes = '100vw', className, priority = false }) {
  const meta = media[name]
  if (!meta) {
    // Uploaded via the admin (Supabase Storage URL) — no responsive sizes available.
    if (/^(https:\/\/|\/)/.test(name)) {
      return <img className={className} src={name} alt={alt} loading={priority ? 'eager' : 'lazy'} decoding="async" />
    }
    throw new Error(`Picture: "${name}" is not in src/content/media.json — run npm run media`)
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
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        decoding={priority ? 'sync' : 'async'}
      />
    </picture>
  )
}
