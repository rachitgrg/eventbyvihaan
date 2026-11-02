import media from '../content/media.json'

export { media }

/** URL of one generated size of an optimized image. */
export const imageUrl = (name, width, ext) => `/media/img/${name}-${width}.${ext}`

/** Largest WebP of an image, e.g. for a <video poster>. */
export const posterUrl = (name) => imageUrl(name, media[name].widths.at(-1), 'webp')
