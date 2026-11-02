import { useEffect } from 'react'

/**
 * One IntersectionObserver for every `[data-reveal]` element on the page.
 * Content is visible by default (no-JS / prerendered HTML); hiding only starts
 * once `html.reveal-ready` is set, and anything already on screen is marked
 * shown first so it never flickers. Motion itself is CSS (see index.css).
 */
export function useReveal() {
  useEffect(() => {
    const root = document.documentElement
    const els = [...document.querySelectorAll('[data-reveal]:not([data-shown])')]
    const show = (el) => el.setAttribute('data-shown', '')

    if (!('IntersectionObserver' in window)) {
      els.forEach(show)
      return
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          show(entry.target)
          io.unobserve(entry.target)
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    )

    const fold = window.innerHeight
    for (const el of els) {
      if (el.getBoundingClientRect().top < fold) show(el)
      else io.observe(el)
    }
    root.classList.add('reveal-ready')

    return () => io.disconnect()
  }, [])
}
