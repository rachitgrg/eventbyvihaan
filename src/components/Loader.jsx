import { useEffect, useState } from 'react'
import { site } from '../content'
import './Loader.css'

const MIN_DISPLAY_MS = 1000
const MAX_WAIT_MS = 2500
const COMPLETE_HOLD_MS = 150
const FADE_MS = 450

function waitForImage(img) {
  if (img.complete) {
    return img.decode ? img.decode().catch(() => {}) : Promise.resolve()
  }
  return new Promise((resolve) => {
    img.addEventListener('load', resolve, { once: true })
    img.addEventListener('error', resolve, { once: true })
  }).then(() => (img.decode ? img.decode().catch(() => {}) : undefined))
}

function collectEagerImages() {
  const seen = new Set()
  const unique = []
  for (const img of document.querySelectorAll('main img')) {
    if (img.loading === 'lazy' || img.getClientRects().length === 0) continue
    const key = img.currentSrc || img.getAttribute('src') || ''
    if (key && seen.has(key)) continue
    if (key) seen.add(key)
    unique.push(img)
  }
  return unique
}

/**
 * Full-screen brand preloader that keeps the entire site mounted underneath
 * and waits for fonts, window load, and visible eager images to load and decode
 * before completing the progress line from 0 to 100% and fading out.
 */
export default function Loader() {
  const [phase, setPhase] = useState('loading') // loading | fading | done
  const [progress, setProgress] = useState(0) // 0..1

  useEffect(() => {
    const root = document.documentElement
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const minDuration = reduced ? 120 : MIN_DISPLAY_MS
    const maxWait = reduced ? 350 : MAX_WAIT_MS
    let cancelled = false
    let rafId = 0
    let holdTimer
    let fadeTimer

    root.classList.add('loader-open')

    const imgs = collectEagerImages()
    const fontTask = document.fonts?.ready?.catch(() => {}) ?? Promise.resolve()
    const loadTask =
      document.readyState === 'complete'
        ? Promise.resolve()
        : new Promise((resolve) => window.addEventListener('load', resolve, { once: true }))

    const totalTasks = imgs.length + 2
    let completed = 0
    let assetsReady = false
    const startTime = performance.now()

    const bump = () => {
      if (cancelled) return
      completed += 1
    }

    const tracked = [
      fontTask.then(bump),
      loadTask.then(bump),
      ...imgs.map((img) => waitForImage(img).then(bump)),
    ]

    Promise.allSettled(tracked).then(() => {
      assetsReady = true
    })

    let current = 0
    let maxTarget = 0
    let finishing = false

    const startFadeOut = () => {
      if (cancelled || finishing) return
      finishing = true
      setProgress(1)
      holdTimer = window.setTimeout(() => {
        if (cancelled) return
        setPhase('fading')
        root.classList.remove('loader-open')
        fadeTimer = window.setTimeout(() => {
          if (!cancelled) setPhase('done')
        }, reduced ? 40 : FADE_MS)
      }, reduced ? 40 : COMPLETE_HOLD_MS)
    }

    const tick = (now) => {
      if (cancelled) return
      const elapsed = now - startTime
      const timeFraction = Math.min(1, elapsed / minDuration)
      const timedOut = elapsed >= maxWait
      const assetFraction = assetsReady || timedOut ? 1 : Math.min(0.95, completed / totalTasks)
      const rawTarget = assetsReady && timeFraction >= 1 ? 1 : timedOut ? 1 : Math.min(timeFraction, assetFraction)
      maxTarget = Math.max(maxTarget, rawTarget)

      if (reduced && maxTarget === 1) {
        current = 1
      } else {
        current += (maxTarget - current) * (maxTarget === 1 ? 0.32 : 0.22)
        if (maxTarget === 1 && current > 0.992) current = 1
      }

      setProgress(current)

      if (current >= 1) {
        startFadeOut()
        return
      }
      rafId = window.requestAnimationFrame(tick)
    }

    rafId = window.requestAnimationFrame(tick)

    return () => {
      cancelled = true
      root.classList.remove('loader-open')
      if (rafId) window.cancelAnimationFrame(rafId)
      window.clearTimeout(holdTimer)
      window.clearTimeout(fadeTimer)
    }
  }, [])

  if (phase === 'done') return null

  return (
    <div
      className={`loader ${phase === 'fading' ? 'loader--fading' : ''}`}
      role="status"
      aria-live="polite"
      aria-label={`Loading ${site.brand.name}`}
    >
      <div className="loader__inner">
        <div className="loader__line loader__line--top" aria-hidden="true" />
        <div className="loader__content">
          <span className="loader__label">EST. {site.foundingYear || 2024}</span>
          <p className="loader__brand">{site.brand.name}</p>
          <p className="loader__tagline">{site.brand.tagline}</p>
        </div>
        <div className="loader__line loader__line--bottom" aria-hidden="true" />
        <div className="loader__progress" aria-hidden="true">
          <div className="loader__bar" style={{ transform: `scaleX(${progress})` }} />
        </div>
      </div>
    </div>
  )
}
