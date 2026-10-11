import { useRef, useEffect, useState, useCallback } from 'react'
import gsap from 'gsap'
import './Works.css'

/* ─── All 6 Glimpse of Magic videos ───────────────────────
   Use extracted crisp JPEG thumbnails for instant rendering
   and zero GPU decoder lag in the auto-scroll track.        */
const RAW_VIDEOS = [
  'WhatsApp Video 2026-10-11 at 10.37.53 PM.mp4',
  'WhatsApp Video 2026-10-11 at 10.39.13 PM.mp4',
  'WhatsApp Video 2026-10-11 at 10.39.18 PM.mp4',
  'WhatsApp Video 2026-10-11 at 10.39.46 PM.mp4',
  'WhatsApp Video 2026-10-11 at 10.39.50 PM.mp4',
  'WhatsApp Video 2026-10-11 at 10.44.39 PM.mp4',
]

const BASE_VID = '/videos/Glimpse of Magic/'
const BASE_IMG = '/photos/Glimpse of Magic/'

const works = RAW_VIDEOS.map((name, i) => {
  const imgName = name.replace('.mp4', '.jpg')
  return {
    id: i,
    src: BASE_VID + encodeURIComponent(name),
    poster: BASE_IMG + encodeURIComponent(imgName),
  }
})

/* ─── Duplicate list for seamless infinite loop ─── */
const LOOP = [...works, ...works, ...works]

/* ─── Single Card ─── */
function GlimpseCard({ item, onHoverStart, onHoverEnd }) {
  const cardRef   = useRef(null)
  const videoRef  = useRef(null)
  const glowRef   = useRef(null)
  const [isHovered, setIsHovered] = useState(false)

  const enter = useCallback(() => {
    setIsHovered(true)
    onHoverStart()
    gsap.to(cardRef.current, {
      scale: 1.08,
      y: -10,
      zIndex: 20,
      boxShadow: '0 32px 72px rgba(0,0,0,0.55), 0 0 48px rgba(201,169,110,0.3)',
      duration: 0.4,
      ease: 'power2.out',
    })
    gsap.to(glowRef.current, { opacity: 1, scale: 1.2, duration: 0.45, ease: 'power2.out' })
    if (videoRef.current) {
      videoRef.current.currentTime = 0
      videoRef.current.play().catch(() => {})
    }
  }, [onHoverStart])

  const leave = useCallback(() => {
    setIsHovered(false)
    onHoverEnd()
    gsap.to(cardRef.current, {
      scale: 1,
      y: 0,
      zIndex: 1,
      boxShadow: '0 6px 24px rgba(0,0,0,0.18)',
      duration: 0.45,
      ease: 'power2.inOut',
    })
    gsap.to(glowRef.current, { opacity: 0, scale: 1, duration: 0.4, ease: 'power2.inOut' })
    if (videoRef.current) {
      videoRef.current.pause()
    }
  }, [onHoverEnd])

  return (
    <div className="gm-card-wrapper">
      <div ref={glowRef} className="gm-card__glow" />
      <div
        ref={cardRef}
        className="gm-card"
        onMouseEnter={enter}
        onMouseLeave={leave}
      >
        {/* Crisp static thumbnail: 0% GPU load while scrolling */}
        <img
          src={item.poster}
          alt="Glimpse of Magic"
          className="gm-card__thumb"
          loading="lazy"
          decoding="async"
        />

        {/* Video plays smoothly when hovered */}
        <video
          ref={videoRef}
          className={`gm-card__video ${isHovered ? 'is-active' : ''}`}
          src={item.src}
          muted
          loop
          playsInline
          preload="none"
        />
        {/* Gradient overlay */}
        <div className="gm-card__overlay" />
        {/* Sheen */}
        <div className="gm-card__sheen" />
      </div>
    </div>
  )
}

/* ─── Main Section ─── */
export default function Works() {
  const trackRef   = useRef(null)
  const rafRef     = useRef(null)
  const pausedRef  = useRef(false)
  const posRef     = useRef(0)
  const [isPaused, setIsPaused] = useState(false)

  /* Auto-scroll via requestAnimationFrame — smooth & GPU-accelerated */
  useEffect(() => {
    const track = trackRef.current
    if (!track) return

    const SPEED = 0.55   // px per frame — adjust for feel

    const animate = () => {
      if (!pausedRef.current) {
        posRef.current += SPEED

        /* Reset when we've scrolled exactly one full "set" width */
        const totalWidth  = track.scrollWidth
        const setWidth    = totalWidth / 3   // we tripled the list
        if (posRef.current >= setWidth) {
          posRef.current -= setWidth
        }
        track.style.transform = `translateX(-${posRef.current}px)`
      }
      rafRef.current = requestAnimationFrame(animate)
    }

    rafRef.current = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(rafRef.current)
  }, [])

  const pauseScroll = useCallback(() => {
    pausedRef.current = true
    setIsPaused(true)
  }, [])

  const resumeScroll = useCallback(() => {
    pausedRef.current = false
    setIsPaused(false)
  }, [])

  return (
    <section className="works" id="works">
      {/* Background orbs */}
      <div className="works__orb works__orb--1" />
      <div className="works__orb works__orb--2" />

      <div className="container">
        <div className="works__header reveal-section">
          <span className="section-label">Portfolio</span>
          <h2 className="works__heading">
            A Glimpse of <em>Magic</em>
          </h2>
          <p className="works__subheading">
            Real moments, real emotions.{' '}
            <span className="works__highlight">Hover any card to relive the magic.</span>
          </p>
        </div>
      </div>

      {/* Full-bleed scrolling strip */}
      <div className="works__strip">
        {/* Fade masks on edges */}
        <div className="works__fade works__fade--left" />
        <div className="works__fade works__fade--right" />

        <div className="works__track-wrap">
          <div ref={trackRef} className="works__track">
            {LOOP.map((item, i) => (
              <GlimpseCard
                key={`${item.id}-${i}`}
                item={item}
                onHoverStart={pauseScroll}
                onHoverEnd={resumeScroll}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Pause indicator */}
      <div className={`works__pause-badge${isPaused ? ' is-visible' : ''}`}>
        ⏸ Paused
      </div>
    </section>
  )
}
