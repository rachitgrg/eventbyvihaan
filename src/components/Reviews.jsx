import { useCallback, useEffect, useRef, useState } from 'react'
import { reviews } from '../content'
import { safeHttpsUrl } from '../lib/safe-url'
import { InstagramIcon } from './Icons'
import Ornament from './Ornament'
import './Reviews.css'

function chunkReviews(list, size) {
  const pages = []
  for (let i = 0; i < list.length; i += size) {
    pages.push(list.slice(i, i + size))
  }
  return pages
}

function getSlideOffset(slides, index) {
  const firstLeft = slides[0]?.offsetLeft ?? 0
  const slide = slides[index]
  return slide ? Math.max(0, slide.offsetLeft - firstLeft) : 0
}

export default function Reviews() {
  const pages = chunkReviews(reviews, 2)
  const pageCount = pages.length

  const viewportRef = useRef(null)
  const slideRefs = useRef([])
  const activePageRef = useRef(0)
  const touchingRef = useRef(false)
  const readingCardRef = useRef(false)
  const pausedUntilRef = useRef(0)
  const rafRef = useRef(0)

  const [activePage, setActivePage] = useState(0)
  const [onScreen, setOnScreen] = useState(false)

  useEffect(() => {
    activePageRef.current = activePage
  }, [activePage])

  const pauseAuto = useCallback((ms = 8000) => {
    pausedUntilRef.current = Math.max(pausedUntilRef.current, Date.now() + ms)
  }, [])

  const goToPage = useCallback((index, userInitiated = false) => {
    const viewport = viewportRef.current
    const slide = slideRefs.current[index]
    if (!viewport || !slide) return
    if (userInitiated) {
      pauseAuto(8000)
    }
    setActivePage(index)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    viewport.scrollTo({
      left: getSlideOffset(slideRefs.current, index),
      behavior: reduced ? 'auto' : 'smooth',
    })
  }, [pauseAuto])

  // Track section visibility so auto-slide only runs while the carousel is on screen
  useEffect(() => {
    const el = viewportRef.current
    if (!el || pageCount <= 1 || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(
      ([entry]) => setOnScreen(entry.isIntersecting),
      { threshold: 0.1 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [pageCount])

  // Auto-advance every 4.5s across mobile & desktop when visible and not actively reading/interacting
  useEffect(() => {
    if (pageCount <= 1 || !onScreen) return
    const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)')

    const timer = window.setInterval(() => {
      if (reducedMq.matches) return
      if (document.visibilityState !== 'visible') return
      if (touchingRef.current || readingCardRef.current || Date.now() < pausedUntilRef.current) return
      const next = (activePageRef.current + 1) % pageCount
      goToPage(next, false)
    }, 4500)

    return () => window.clearInterval(timer)
  }, [pageCount, onScreen, goToPage])

  useEffect(() => () => {
    if (rafRef.current) window.cancelAnimationFrame(rafRef.current)
  }, [])

  const handleScroll = () => {
    if (rafRef.current) return
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = 0
      const viewport = viewportRef.current
      if (!viewport) return
      const left = viewport.scrollLeft
      let closest = 0
      let minDist = Infinity
      slideRefs.current.forEach((slide, idx) => {
        if (!slide) return
        const dist = Math.abs(getSlideOffset(slideRefs.current, idx) - left)
        if (dist < minDist) {
          minDist = dist
          closest = idx
        }
      })
      if (closest !== activePageRef.current) {
        setActivePage(closest)
      }
    })
  }

  if (!reviews.length) return null

  return (
    <section className="section reviews" id="reviews" aria-labelledby="reviews-title">
      <div className="container">
        <header className="section-header" data-reveal>
          <p className="section-label">Testimonials</p>
          <h2 className="section-title" id="reviews-title">
            Words of <em>Love</em>
          </h2>
          <Ornament />
        </header>

        <div className="reviews__carousel">
          <div
            ref={viewportRef}
            className="reviews__viewport"
            data-reveal
            onScroll={pageCount > 1 ? handleScroll : undefined}
            onWheel={(e) => {
              if (Math.abs(e.deltaX) > 4) pauseAuto(8000)
            }}
            onTouchStart={() => {
              touchingRef.current = true
              pauseAuto(8000)
            }}
            onTouchEnd={() => {
              touchingRef.current = false
              pauseAuto(8000)
            }}
            onTouchCancel={() => {
              touchingRef.current = false
            }}
            onPointerDown={() => pauseAuto(8000)}
          >
            <div className="reviews__track">
              {pages.map((pair, pageIdx) => (
                <ul
                  key={pair.map((r) => r.id).join('-')}
                  ref={(el) => (slideRefs.current[pageIdx] = el)}
                  className="reviews__slide"
                >
                  {pair.map((review) => {
                    const reelUrl = safeHttpsUrl(review.instagramUrl ?? review.instagram_url)
                    const stars = Math.max(1, Math.min(5, Math.round(Number(review.rating) || 5)))
                    const authorName = String(review.name || 'Guest')
                    return (
                      <li key={review.id} className="reviews__item">
                        <figure
                          className="review-card"
                          onPointerEnter={(e) => {
                            if (e.pointerType === 'mouse') readingCardRef.current = true
                          }}
                          onPointerLeave={(e) => {
                            if (e.pointerType === 'mouse') readingCardRef.current = false
                          }}
                          onFocusCapture={() => {
                            readingCardRef.current = true
                          }}
                          onBlurCapture={(e) => {
                            if (!e.currentTarget.contains(e.relatedTarget)) {
                              readingCardRef.current = false
                            }
                          }}
                        >
                          {!review.published && <span className="review-card__sample">Sample — replace before launch</span>}
                          <p className="review-card__stars" role="img" aria-label={`Rated ${stars} out of 5`}>
                            {'★'.repeat(stars)}
                          </p>
                          <blockquote className="review-card__text">
                            <p>“{review.text}”</p>
                          </blockquote>
                          <div className="review-card__footer">
                            <figcaption className="review-card__author">
                              <span className="review-card__avatar" aria-hidden="true">
                                {authorName.charAt(0)}
                              </span>
                              <span>
                                <span className="review-card__name">{authorName}</span>
                                <span className="review-card__event">{review.event}</span>
                              </span>
                            </figcaption>
                            {reelUrl && (
                              <a
                                href={reelUrl}
                                className="review-card__reel"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`Watch ${authorName}'s video testimonial on Instagram`}
                                title="Watch video review on Instagram"
                              >
                                <InstagramIcon />
                              </a>
                            )}
                          </div>
                        </figure>
                      </li>
                    )
                  })}
                </ul>
              ))}
            </div>
          </div>

          {pageCount > 1 && (
            <div className="reviews__controls" aria-label="Testimonial slides">
              <button
                type="button"
                className="reviews__arrow"
                aria-label="Previous testimonials"
                onClick={() => goToPage((activePage - 1 + pageCount) % pageCount, true)}
              >
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                  <path d="M15 18l-6-6 6-6" />
                </svg>
              </button>

              <div className="reviews__dots" role="tablist" aria-label="Select testimonial pair">
                {pages.map((pair, idx) => (
                  <button
                    key={pair.map((r) => r.id).join('-')}
                    type="button"
                    role="tab"
                    aria-selected={idx === activePage}
                    aria-label={`Show reviews ${idx * 2 + 1} to ${Math.min((idx + 1) * 2, reviews.length)}`}
                    className={`reviews__dot ${idx === activePage ? 'reviews__dot--active' : ''}`}
                    onClick={() => goToPage(idx, true)}
                  >
                    <span className="reviews__dot-pill" aria-hidden="true" />
                  </button>
                ))}
              </div>

              <button
                type="button"
                className="reviews__arrow"
                aria-label="Next testimonials"
                onClick={() => goToPage((activePage + 1) % pageCount, true)}
              >
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                  <path d="M9 18l6-6-6-6" />
                </svg>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
