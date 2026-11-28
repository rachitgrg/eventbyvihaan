import { useEffect } from 'react'

const KEY = 'adm:last-activity'
const EVENTS = ['pointerdown', 'keydown', 'scroll', 'touchstart']

const readStore = () => {
  try {
    return Number(localStorage.getItem(KEY)) || 0
  } catch {
    return 0
  }
}

export const touchIdle = () => {
  try {
    localStorage.setItem(KEY, String(Date.now()))
  } catch {
    // Storage blocked (private mode); idle timer still runs in-tab via last activity.
  }
}

export const clearIdle = () => {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // Ignore storage access errors.
  }
}

/** Signs out after `ms` without interaction, across tabs and reloads. */
export function useIdleLogout(enabled, ms, onTimeout) {
  useEffect(() => {
    if (!enabled) return
    const now = () => Date.now()
    const stored = readStore()

    // A stale session from yesterday shouldn't survive a reload.
    if (stored && now() - stored > ms) {
      onTimeout()
      return
    }
    let last = now()
    touchIdle()

    const onActivity = () => {
      const current = now()
      // Throttle writes to once every 15s
      if (current - last > 15000) {
        last = current
        touchIdle()
      }
    }
    EVENTS.forEach((e) => window.addEventListener(e, onActivity, { passive: true }))
    const timer = setInterval(() => {
      const latest = readStore() || last
      if (now() - latest > ms) onTimeout()
    }, 30000)

    return () => {
      EVENTS.forEach((e) => window.removeEventListener(e, onActivity))
      clearInterval(timer)
    }
  }, [enabled, ms, onTimeout])
}
