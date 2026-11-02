import { useSyncExternalStore } from 'react'
import { site } from '../content'
import './Hero.css'

const HERO_VIDEO = '/videos/Hero Section/ambani-video.mp4'

// The video is a progressive enhancement: skipped for reduced motion or Save-Data.
function shouldPlayVideo() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  const conn = navigator.connection
  if (conn && (conn.saveData || /2g/.test(conn.effectiveType || ''))) return false
  return true
}

const noSubscribe = () => () => {}

export default function Hero() {
  // false on the server and during hydration, then the real client answer.
  const playVideo = useSyncExternalStore(noSubscribe, shouldPlayVideo, () => false)
  const videoSrc = playVideo ? encodeURI(HERO_VIDEO) : null

  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      {videoSrc && (
        <video
          className="hero__video"
          src={videoSrc}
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

      <div className="hero__content">
        <p className="hero__label">{site.brand.name}</p>
        <h1 className="hero__title" id="hero-title">
          <span className="hero__line">Crafting</span>
          <span className="hero__line hero__line--italic">Unforgettable</span>
          <span className="hero__line">Weddings</span>
        </h1>
        <div className="hero__divider" aria-hidden="true" />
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
