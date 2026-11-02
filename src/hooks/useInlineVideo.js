import { useCallback, useEffect, useRef, useState } from 'react'
import { playExclusive } from '../lib/playback'

/** Tap/hover-to-play video that pauses when it scrolls off screen. */
export function useInlineVideo(src) {
  const videoRef = useRef(null)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return // still-only card
    const onPlaying = () => setPlaying(true)
    const onPause = () => setPlaying(false)
    video.addEventListener('playing', onPlaying)
    video.addEventListener('pause', onPause)

    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) video.pause()
    })
    io.observe(video)

    return () => {
      io.disconnect()
      video.removeEventListener('playing', onPlaying)
      video.removeEventListener('pause', onPause)
      video.pause()
    }
  }, [])

  const play = useCallback(() => {
    if (videoRef.current) playExclusive(videoRef.current, src)
  }, [src])

  const pause = useCallback(() => videoRef.current?.pause(), [])

  const toggle = useCallback(() => {
    const video = videoRef.current
    if (!video) return
    if (video.paused) play()
    else video.pause()
  }, [play])

  return { videoRef, playing, play, pause, toggle }
}
