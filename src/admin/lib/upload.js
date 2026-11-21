import { demo, MEDIA_BUCKET, supabase } from '../supabase'

// Mirrors the bucket's server-side limits (supabase/migrations/0001_init.sql),
// so people get a clear message before uploading.
export const LIMITS = {
  image: { types: { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif' }, maxMb: 5 },
  video: { types: { 'video/mp4': 'mp4' }, maxMb: 20 },
}

export function checkFile(file, kind) {
  const limit = LIMITS[kind]
  if (!limit.types[file.type]) return `Please choose a ${Object.values(limit.types).join(', ').toUpperCase()} file.`
  if (file.size > limit.maxMb * 1024 * 1024) {
    return kind === 'video'
      ? `Videos must be under ${limit.maxMb} MB — compress it first (see scripts/encode-videos.md).`
      : `Images must be under ${limit.maxMb} MB.`
  }
  return ''
}

/** Uploads to media/<folder>/<random>.<ext> and returns the public URL. */
export async function uploadMedia(file, kind, folder) {
  const problem = checkFile(file, kind)
  if (problem) throw new Error(problem)
  if (demo) throw new Error('Uploads are turned off in demo mode.')
  const path = `${folder}/${crypto.randomUUID()}.${LIMITS[kind].types[file.type]}`
  const { error } = await supabase.storage
    .from(MEDIA_BUCKET)
    .upload(path, file, { contentType: file.type, cacheControl: '31536000', upsert: false })
  if (error) throw new Error('Upload failed. Please try again.')
  return supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl
}
