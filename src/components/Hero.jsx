import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import './Hero.css'

export default function Hero() {
  const videoDesktopRef = useRef(null)
  const videoMobileRef = useRef(null)
  const [videoLoaded, setVideoLoaded] = useState(false)

  useEffect(() => {
    // Ensure videos play
    const playVideo = (ref) => {
      if (ref.current) {
        ref.current.play().catch(() => {})
      }
    }
    playVideo(videoDesktopRef)
    playVideo(videoMobileRef)

    // GSAP Animation
    const ctx = gsap.context(() => {
      gsap.set('.hero__content', { y: 100, opacity: 0 })
      gsap.to('.hero__content', {
        y: 0,
        opacity: 1,
        duration: 1.2,
        ease: 'power3.out',
        delay: 0.2
      })
    })

    return () => ctx.revert()
  }, [])

  return (
    <section className="hero" id="home">
      {/* Desktop Video (16:9 landscape) */}
      <video
        ref={videoDesktopRef}
        className="hero__video hero__video--desktop"
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        onCanPlayThrough={() => setVideoLoaded(true)}
        poster="https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=1920&q=80"
      >
        <source
          src="/videos/Hero Section/ambani-video.mp4"
          type="video/mp4"
        />
      </video>

      {/* Mobile Video (separate lighter video for performance) */}
      <video
        ref={videoMobileRef}
        className="hero__video hero__video--mobile"
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        poster="https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800&q=60"
      >
        <source
          src="/videos/Hero Section/ambani-video.mp4"
          type="video/mp4"
        />
      </video>

      {/* Overlay Gradient */}
      <div className="hero__overlay"></div>

      {/* Decorative Elements */}
      <div className="hero__corner hero__corner--tl"></div>
      <div className="hero__corner hero__corner--tr"></div>
      <div className="hero__corner hero__corner--bl"></div>
      <div className="hero__corner hero__corner--br"></div>

      {/* Content */}
      <div className="hero__content">
        <span className="hero__label">Welcome to</span>
        <h1 className="hero__title">
          <span className="hero__line">Crafting</span>
          <span className="hero__line hero__line--italic">Unforgettable</span>
          <span className="hero__line">Moments</span>
        </h1>
        <div className="hero__divider"></div>
        <p className="hero__subtitle">
          Bespoke Luxury Events · Weddings · Celebrations
        </p>
        <div className="hero__actions">
          <a href="#works" className="hero__btn hero__btn--primary">
            Explore Our Work
          </a>
          <a href="#contact" className="hero__btn hero__btn--outline">
            Get In Touch
          </a>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="hero__scroll">
        <div className="hero__scroll-line"></div>
        <span>Scroll</span>
      </div>
    </section>
  )
}
