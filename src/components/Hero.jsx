import { useEffect, useState } from 'react'
import { site } from '../content'
import { posterUrl } from '../lib/media'
import Ornament from './Ornament'
import Picture from './Picture'
import './Hero.css'

// The video is a progressive enhancement: it starts only after the page has
// loaded (so it never competes with CSS/fonts/poster) and is skipped for
// reduced motion, Save-Data or 2G connections.
function heroVideo() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null
  const conn = navigator.connection
  if (conn && (conn.saveData || /2g/.test(conn.effectiveType || ''))) return null
  return window.matchMedia('(min-width: 768px)').matches ? '/media/video/hero-1080.mp4' : '/media/video/hero-720.mp4'
}

export default function Hero() {
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    let idleId
    let timerId
    const start = () => {
      if (window.requestIdleCallback) idleId = window.requestIdleCallback(() => setLoaded(true))
      else timerId = window.setTimeout(() => setLoaded(true), 200)
    }
    if (document.readyState === 'complete') start()
    else window.addEventListener('load', start, { once: true })
    return () => {
      window.removeEventListener('load', start)
      if (idleId !== undefined) window.cancelIdleCallback?.(idleId)
      if (timerId !== undefined) window.clearTimeout(timerId)
    }
  }, [])

  // Always null on the server and during hydration, so the markup matches.
  const videoSrc = loaded ? heroVideo() : null

  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <Picture name="hero" alt="" className="hero__poster" sizes="100vw" priority />
      {videoSrc && (
        <video
          className="hero__video"
          src={videoSrc}
          poster={posterUrl('hero')}
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          aria-hidden="true"
        />
      )}
      <div className="hero__overlay" aria-hidden="true" />
      <div className="hero__frame" aria-hidden="true" />
      <div className="petals" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>

      <div className="hero__content">
        <p className="hero__label">{site.brand.name}</p>
        <h1 className="hero__title" id="hero-title">
          <span className="hero__line">Crafting</span>
          <span className="hero__line hero__line--italic foil">Unforgettable</span>
          <span className="hero__line">Weddings</span>
        </h1>
        <Ornament className="hero__ornament" />
        <p className="hero__subtitle">Luxury wedding planning &amp; décor · {site.address.locality} &amp; across India</p>
        <div className="hero__actions">
          <a href="#contact" className="btn btn--primary">
            Plan Your Wedding
          </a>
          <a href="#works" className="btn btn--outline hero__btn-outline">
            See Our Work
          </a>
        </div>
      </div>

      <a href="#about" className="hero__scroll">
        <span className="hero__scroll-line" aria-hidden="true" />
        <span>Scroll</span>
      </a>
    </section>
  )
}
