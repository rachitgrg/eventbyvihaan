import { useRef, useState, useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './Services.css'

const services = [
  {
    id: 'baraat',
    title: 'Baraat',
    subtitle: 'Grand Procession',
    emoji: '🎺',
    video: '/videos/Our Service/baraat-1.mp4',
    thumbnail: '/photos/Our Services/baraat-1.png',
    glowColor: 'rgba(255, 165, 0, 0.35)',
  },
  {
    id: 'firework',
    title: 'Firework',
    subtitle: 'Dazzling Displays',
    emoji: '🎆',
    video: '/videos/Our Service/fireworks-1.mp4',
    thumbnail: '/photos/Our Services/fireworks-1.png',
    glowColor: 'rgba(255, 80, 30, 0.35)',
  },
  {
    id: 'jaimala',
    title: 'Jaimala',
    subtitle: 'Sacred Garland',
    emoji: '💐',
    video: '/videos/Our Service/jaimala-1.mp4',
    thumbnail: '/photos/Our Services/jaimala-1.png',
    glowColor: 'rgba(201, 169, 110, 0.35)',
  },
  {
    id: 'entry',
    title: 'Entry',
    subtitle: 'Dramatic Arrivals',
    emoji: '✨',
    video: '/videos/Our Service/entry-1.mp4',
    thumbnail: '/photos/Our Services/entry-1.png',
    glowColor: 'rgba(130, 60, 200, 0.35)',
  },
  {
    id: 'sangeet',
    title: 'Sangeet',
    subtitle: 'Music & Dance',
    emoji: '🎵',
    video: '/videos/Our Service/sangeet-1.mp4',
    thumbnail: '/photos/Our Services/sangeet-1.png',
    glowColor: 'rgba(0, 140, 200, 0.35)',
  },
  {
    id: 'haldi',
    title: 'Haldi',
    subtitle: 'Joyful Traditions',
    emoji: '🌼',
    video: '/videos/Our Service/haldi-1.mp4',
    thumbnail: '/photos/Our Services/haldi-1.png',
    glowColor: 'rgba(244, 168, 32, 0.35)',
  },
]

function ServiceCard({ service, index }) {
  const cardRef = useRef(null)
  const videoRef = useRef(null)
  const glowRef = useRef(null)
  const labelRef = useRef(null)
  const titleRef = useRef(null)
  const subtitleRef = useRef(null)
  const [isHovered, setIsHovered] = useState(false)

  // GSAP hover-in
  const handleMouseEnter = () => {
    setIsHovered(true)
    gsap.to(cardRef.current, {
      scale: 1.055,
      y: -8,
      boxShadow: `0 28px 64px rgba(0,0,0,0.45), 0 0 40px ${service.glowColor}`,
      duration: 0.42,
      ease: 'power2.out',
    })
    gsap.to(glowRef.current, {
      opacity: 1,
      scale: 1.15,
      duration: 0.5,
      ease: 'power2.out',
    })
    gsap.to(labelRef.current, {
      y: -10,
      duration: 0.4,
      ease: 'power2.out',
    })
    gsap.to(subtitleRef.current, {
      opacity: 1,
      y: 0,
      duration: 0.35,
      delay: 0.05,
      ease: 'power2.out',
    })
    if (videoRef.current) {
      videoRef.current.currentTime = 0
      videoRef.current.play().catch(() => {})
    }
  }

  // GSAP hover-out
  const handleMouseLeave = () => {
    setIsHovered(false)
    gsap.to(cardRef.current, {
      scale: 1,
      y: 0,
      boxShadow: '0 6px 24px rgba(0,0,0,0.18)',
      duration: 0.45,
      ease: 'power2.inOut',
    })
    gsap.to(glowRef.current, {
      opacity: 0,
      scale: 1,
      duration: 0.5,
      ease: 'power2.inOut',
    })
    gsap.to(labelRef.current, {
      y: 0,
      duration: 0.4,
      ease: 'power2.inOut',
    })
    gsap.to(subtitleRef.current, {
      opacity: 0,
      y: 8,
      duration: 0.3,
      ease: 'power2.in',
    })
    if (videoRef.current) {
      videoRef.current.pause()
    }
  }

  // Stagger entry on mount
  useEffect(() => {
    gsap.fromTo(
      cardRef.current,
      { opacity: 0, y: 50, scale: 0.92 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.7,
        delay: index * 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: cardRef.current,
          start: 'top 88%',
        },
      }
    )
  }, [index])

  return (
    <div className="svc-card-wrapper">
      {/* Ambient glow behind card */}
      <div
        ref={glowRef}
        className="svc-card__glow"
        style={{ background: `radial-gradient(ellipse at center, ${service.glowColor} 0%, transparent 70%)` }}
      />

      <div
        ref={cardRef}
        className={`svc-card${isHovered ? ' is-hovered' : ''}`}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {/* Thumbnail image */}
        <img
          src={service.thumbnail}
          alt={service.title}
          className="svc-card__thumb"
          loading="lazy"
        />

        {/* Video (horizontal, object-fit cover crops it to portrait) */}
        <video
          ref={videoRef}
          className="svc-card__video"
          muted
          loop
          playsInline
          preload="none"
        >
          <source src={service.video} type="video/mp4" />
        </video>

        {/* Gradient overlay */}
        <div className="svc-card__overlay" />

        {/* Sheen highlight on hover */}
        <div className="svc-card__sheen" />

        {/* Corner accent */}
        <div className="svc-card__corner-accent" />

        {/* Label */}
        <div ref={labelRef} className="svc-card__label">
          <p ref={subtitleRef} className="svc-card__subtitle">{service.subtitle}</p>
          <h3 ref={titleRef} className="svc-card__title">
            <span className="svc-card__emoji-inline">{service.emoji}</span>
            {service.title}
          </h3>
          <div className="svc-card__bar" />
        </div>
      </div>
    </div>
  )
}

export default function Services() {
  return (
    <section className="services" id="services">
      {/* Animated background orbs */}
      <div className="services__orb services__orb--1" />
      <div className="services__orb services__orb--2" />
      <div className="services__orb services__orb--3" />

      {/* Dot grid texture */}
      <div className="services__bg-pattern" />

      <div className="container">
        <div className="services__header reveal-section">
          <span className="section-label">What We Do</span>
          <h2 className="services__heading">
            Our <em>Services</em>
          </h2>
          <p className="services__subheading">
            Every detail considered. Every moment perfected.{' '}
            <span className="services__subheading-highlight">Hover to see the magic unfold.</span>
          </p>
        </div>

        <div className="services__grid">
          {services.map((service, i) => (
            <ServiceCard key={service.id} service={service} index={i} />
          ))}
        </div>
      </div>
    </section>
  )
}
