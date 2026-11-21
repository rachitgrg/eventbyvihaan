import { useEffect, useRef, useState } from 'react'
import { site } from '../content'
import Ornament from './Ornament'
import './About.css'

function AnimatedCounter({ value }) {
  const match = String(value).match(/^(\d+)(.*)$/)
  const target = match ? parseInt(match[1], 10) : 0
  const suffix = match ? match[2] : ''

  const isReduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  // In SSR or reduced-motion render the full value; in browser initialize at 0 for dynamic animation
  const [count, setCount] = useState(() => (typeof window === 'undefined' || isReduced ? target : 0))
  const ref = useRef(null)

  useEffect(() => {
    if (isReduced) return

    const el = ref.current
    if (!el) return

    let rafId
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          observer.disconnect()

          const duration = 1800
          const startTime = performance.now()

          const step = (now) => {
            const elapsed = now - startTime
            const progress = Math.min(elapsed / duration, 1)
            // Cubic ease out
            const easeOut = 1 - Math.pow(1 - progress, 3)
            const current = Math.round(easeOut * target)
            setCount(current)

            if (progress < 1) {
              rafId = requestAnimationFrame(step)
            } else {
              setCount(target)
            }
          }

          rafId = requestAnimationFrame(step)
        }
      },
      { threshold: 0.2 }
    )

    observer.observe(el)
    return () => {
      observer.disconnect()
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [target, isReduced])

  return (
    <span ref={ref} className="about__stat-number">
      {count}
      {suffix}
    </span>
  )
}

export default function About() {
  return (
    <section className="section about" id="about" aria-labelledby="about-title">
      <div className="container about__container">
        <header className="about__header" data-reveal>
          <p className="section-label">About Us</p>
          <h2 className="section-title" id="about-title">
            Where <em>Vision</em> Meets Perfection
          </h2>
          <Ornament className="about__ornament" />
        </header>

        <div className="about__text" data-reveal style={{ '--i': 1 }}>
          <p className="about__lead">
            At {site.brand.name}, every celebration is a masterpiece — your story, brought to life with meticulous
            attention to detail and an unwavering commitment to luxury.
          </p>
          <p className="about__body">
            From grand royal weddings in the palaces of Rajasthan to intimate soirées under the stars, our team turns
            your vision into an extraordinary reality, blending traditional elegance with contemporary design. Our
            planners, designers and artisans work behind the scenes so you can be fully present in your celebration,
            surrounded by beauty and joy.
          </p>
          <p className="about__signature">
            <span className="about__signature-line" aria-hidden="true" />
            Vihaan &amp; Team
          </p>
        </div>

        <dl className="about__stats" data-reveal style={{ '--i': 2 }}>
          {site.stats.map((stat) => (
            <div className="about__stat" key={stat.label}>
              <dd className="about__stat-value">
                <AnimatedCounter value={stat.value} />
              </dd>
              <dt className="about__stat-label">{stat.label}</dt>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
