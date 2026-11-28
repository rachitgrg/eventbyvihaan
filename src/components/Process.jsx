import { useEffect, useRef, useState } from 'react'
import { process } from '../content'
import Ornament from './Ornament'
import ProcessDiagram from './ProcessDiagrams'
import './Process.css'

const STEP_THEMES = ['champagne', 'saffron', 'emerald', 'ruby']
const DESKTOP_BP = 900

export default function Process() {
  const [activeStep, setActiveStep] = useState(0)
  const [progress, setProgress] = useState(0)
  const sectionRef = useRef(null)
  const stepRefs = useRef([])
  const count = process.steps.length

  // Desktop: scroll progress through the tall sticky section dynamically drives the active stage.
  // Mobile (< 900px): IntersectionObserver tracks whichever stage is centered as the user scrolls.
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const isDesktop = () => window.innerWidth >= DESKTOP_BP && !reduced

    let rafId = 0

    const updateFromScroll = () => {
      rafId = 0
      if (!isDesktop() || !sectionRef.current) return
      const rect = sectionRef.current.getBoundingClientRect()
      const stickyOffset = 64
      const scrollable = Math.max(1, rect.height - (window.innerHeight - stickyOffset))
      const raw = (stickyOffset - rect.top) / scrollable
      const clamped = Math.min(1, Math.max(0, raw))
      setProgress(clamped)
      const nextStep = Math.min(count - 1, Math.floor(clamped * count * 0.999))
      setActiveStep(nextStep)
    }

    const onScroll = () => {
      if (!rafId && isDesktop()) {
        rafId = window.requestAnimationFrame(updateFromScroll)
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    updateFromScroll()

    const observers = []
    if (!isDesktop()) {
      stepRefs.current.forEach((el, index) => {
        if (!el) return
        const observer = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (entry.isIntersecting) {
                setActiveStep(index)
                setProgress(index / Math.max(1, count - 1))
              }
            }
          },
          { rootMargin: '-28% 0px -38% 0px', threshold: 0.2 },
        )
        observer.observe(el)
        observers.push(observer)
      })
    }

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (rafId) window.cancelAnimationFrame(rafId)
      observers.forEach((obs) => obs.disconnect())
    }
  }, [count])

  const selectStep = (index) => {
    setActiveStep(index)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (window.innerWidth >= DESKTOP_BP && !reduced && sectionRef.current) {
      const rect = sectionRef.current.getBoundingClientRect()
      const sectionTop = window.scrollY + rect.top
      const stickyOffset = 64
      const scrollable = Math.max(1, rect.height - (window.innerHeight - stickyOffset))
      const targetProgress = (index + 0.5) / count
      const targetY = sectionTop - stickyOffset + targetProgress * scrollable
      window.scrollTo({ top: targetY, behavior: 'smooth' })
    }
  }

  const activeTheme = STEP_THEMES[activeStep % STEP_THEMES.length]
  const activeData = process.steps[activeStep]
  const lineFill = count > 1 ? activeStep / (count - 1) : 1

  return (
    <section
      ref={sectionRef}
      className="section process"
      id="process"
      aria-labelledby="process-title"
      style={{ '--step-count': count, '--scroll-progress': progress, '--line-fill': lineFill }}
    >
      <div className="process__sticky">
        <div className="container process__container">
          <header className="section-header process__header" data-reveal>
            <p className="section-label">How We Work</p>
            <h2 className="section-title" id="process-title">
              From First Call to <em>Vidaai</em>
            </h2>
            <Ornament className="process__ornament" />
          </header>

          <div className="process__stage" data-theme={activeTheme}>
            {/* Left column: vertical numbered stepper */}
            <ol className="process__stepper" aria-label="Planning stages">
              {process.steps.map((step, i) => {
                const isActive = activeStep === i
                const isDone = i < activeStep
                const theme = STEP_THEMES[i % STEP_THEMES.length]

                return (
                  <li
                    key={step.title}
                    ref={(el) => (stepRefs.current[i] = el)}
                    className={[
                      'process__step',
                      isActive ? 'process__step--active' : '',
                      isDone ? 'process__step--done' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    data-theme={theme}
                  >
                    <button
                      type="button"
                      className="process__step-btn"
                      aria-expanded={isActive}
                      onClick={() => selectStep(i)}
                    >
                      <span className="process__number" aria-hidden="true">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="process__step-body">
                        <span className="process__title">{step.title}</span>
                        <span className="process__text-wrap">
                          <span className="process__text">{step.text}</span>
                        </span>
                      </span>
                    </button>

                    {/* Mobile inline diagram so each stage shows its illustration on small screens */}
                    <div className="process__mobile-diagram" aria-hidden="true">
                      <ProcessDiagram stepIndex={i} />
                    </div>
                  </li>
                )
              })}
            </ol>

            {/* Right column: luxury medallion displaying the current stage's fine-line diagram */}
            <div className="process__visual" aria-live="polite">
              <div className="process__medallion" data-theme={activeTheme}>
                <span className="process__orbit" aria-hidden="true" />
                <span className="process__corner process__corner--tl" aria-hidden="true" />
                <span className="process__corner process__corner--br" aria-hidden="true" />

                <div className="process__medallion-inner">
                  <span className="process__stage-pill">
                    Stage {String(activeStep + 1).padStart(2, '0')} of {String(count).padStart(2, '0')}
                  </span>

                  <ProcessDiagram stepIndex={activeStep} />

                  <p className="process__visual-caption">{activeData?.title}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
