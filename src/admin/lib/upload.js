import { MEDIA_BUCKET, supabase } from '../supabase'

// Mirrors the bucket's server-side limits so users get a clear message before uploading.
export const LIMITS = {
  image: { types: { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif' }, maxMb: 5 },
  video: { types: { 'video/mp4': 'mp4' }, maxMb: 20 },
}

export function checkFile(file, kind) {
  const limit = LIMITS[kind]
  if (!limit.types[file.type]) return `Please choose a ${Object.values(limit.types).join(', ').toUpperCase()} file.`
  if (file.size > limit.maxMb * 1024 * 1024) {
    return kind === 'video'
      ? `Videos must be under ${limit.maxMb} MB — compress it first.`
      : `Images must be under ${limit.maxMb} MB.`
  }
  return ''
}

/** Verify file header magic bytes match the declared MIME type. */
async function hasValidMagicBytes(file) {
  const bytes = new Uint8Array(await file.slice(0, 16).arrayBuffer())
  const ascii = (start, end) => String.fromCharCode(...bytes.slice(start, end))
  switch (file.type) {
    case 'image/jpeg':
      return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
    case 'image/png':
      return bytes.length >= 8 && bytes[0] === 0x89 && ascii(1, 4) === 'PNG' && bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a
    case 'image/webp':
      return bytes.length >= 12 && ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP'
    case 'image/avif':
      return bytes.length >= 12 && ascii(4, 8) === 'ftyp' && ['avif', 'avis', 'mif1', 'miaf'].includes(ascii(8, 12))
    case 'video/mp4':
      return bytes.length >= 8 && ascii(4, 8) === 'ftyp'
    default:
      return false
  }
}

/** Uploads to media/<folder>/<random>.<ext> and returns the public URL. */
export async function uploadMedia(file, kind, folder) {
  const problem = checkFile(file, kind)
  if (problem) throw new Error(problem)
  if (!(await hasValidMagicBytes(file))) {
    throw new Error('File contents do not match the selected file format.')
  }
  const path = `${folder}/${crypto.randomUUID()}.${LIMITS[kind].types[file.type]}`
  const { error } = await supabase.storage
    .from(MEDIA_BUCKET)
    .upload(path, file, { contentType: file.type, cacheControl: '31536000', upsert: false })
  if (error) throw new Error('Upload failed. Please try again.')
  return supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl
}
