import { useEffect, useRef, useState } from 'react'
import Ornament from './Ornament'
import { gallery } from '../content'
import MediaCard from './MediaCard'
import './Works.css'

function Group({ clone = false }) {
  return (
    <ul className={`works__group ${clone ? 'works__group--clone' : ''}`} aria-hidden={clone || undefined}>
      {gallery.map((item) => (
        <li key={item.id} className="works__item">
          <MediaCard
            className="works__card"
            video={item.video}
            image={item.image}
            sizes="(min-width: 768px) 270px, 68vw"
            alt={clone ? '' : item.alt}
            label={item.alt}
            focusable={!clone}
            eager
          />
        </li>
      ))}
    </ul>
  )
}

export default function Works() {
  const viewportRef = useRef(null)
  const [onScreen, setOnScreen] = useState(true)

  // The CSS marquee only runs while the strip is on screen.
  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting))
    io.observe(viewportRef.current)
    return () => io.disconnect()
  }, [])

  return (
    <section className="section works" id="works" aria-labelledby="works-title">
      <div className="container">
        <header className="section-header" data-reveal>
          <p className="section-label">Portfolio</p>
          <h2 className="section-title" id="works-title">
            A Glimpse of <em>Magic</em>
          </h2>
          <Ornament />
          <p className="section-intro">
            Real moments, real emotions.{' '}
            <span className="hint-hover">Hover over any moment to relive it.</span>
            <span className="hint-touch">Swipe through and tap to play.</span>
          </p>
        </header>
      </div>

      <div ref={viewportRef} className="works__viewport" data-paused={!onScreen} data-reveal>
        <div className="works__track">
          <Group />
          <Group clone />
        </div>
      </div>
    </section>
  )
}
