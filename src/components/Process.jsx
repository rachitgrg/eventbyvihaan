import { useEffect, useRef, useState } from 'react'
import { process } from '../content'
import Ornament from './Ornament'
import './Process.css'

const STEP_THEMES = ['champagne', 'saffron', 'emerald', 'ruby']

export default function Process() {
  const [activeStep, setActiveStep] = useState(0)
  const stepRefs = useRef([])

  useEffect(() => {
    const observers = []

    stepRefs.current.forEach((el, index) => {
      if (!el) return

      // Triggers when the card crosses the center area of the screen
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveStep(index)
            }
          })
        },
        {
          rootMargin: '-20% 0px -25% 0px',
          threshold: 0.3,
        }
      )

      observer.observe(el)
      observers.push(observer)
    })

    return () => {
      observers.forEach((obs) => obs.disconnect())
    }
  }, [])

  return (
    <section className="section process" id="process" aria-labelledby="process-title">
      <div className="container process__container">
        <header className="section-header process__header" data-reveal>
          <p className="section-label">How We Work</p>
          <h2 className="section-title" id="process-title">
            From First Call to <em>Vidaai</em>
          </h2>
          <Ornament className="process__ornament" />
        </header>

        <ol className="process__steps">
          {process.steps.map((step, i) => {
            const isActive = activeStep === i
            const theme = STEP_THEMES[i % STEP_THEMES.length]

            return (
              <li
                ref={(el) => (stepRefs.current[i] = el)}
                className={`process__step ${isActive ? 'process__step--active' : ''}`}
                key={step.title}
                data-theme={theme}
                data-reveal
                style={{ '--i': i }}
                onMouseEnter={() => setActiveStep(i)}
                onClick={() => setActiveStep(i)}
              >
                <div className="process__card-inner">
                  <span className="process__number" aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <h3 className="process__title">{step.title}</h3>
                  <p className="process__text">{step.text}</p>
                </div>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
