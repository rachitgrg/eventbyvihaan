// Only one inline video plays at a time across the whole page.
let current = null

export function playExclusive(video, src) {
  if (current && current !== video) current.pause()
  current = video
  // Videos are rendered without src so nothing downloads until first play.
  if (!video.getAttribute('src')) video.src = src
  return video.play().catch(() => {})
}
