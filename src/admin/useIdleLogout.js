import { useEffect } from 'react'

const KEY = 'adm:last-activity'
const EVENTS = ['pointerdown', 'keydown', 'scroll', 'touchstart']

/** Signs out after `ms` without interaction, across tabs and reloads. */
export function useIdleLogout(enabled, ms, onTimeout) {
  useEffect(() => {
    if (!enabled) return
    const now = () => Date.now()
    const read = () => Number(localStorage.getItem(KEY)) || now()
    const touch = () => localStorage.setItem(KEY, String(now()))

    // A stale session from yesterday shouldn't survive a reload.
    if (now() - read() > ms) {
      onTimeout()
      return
    }
    touch()

    let last = 0
    const onActivity = () => {
      // Throttle writes to once every 15s
      if (now() - last > 15000) {
        last = now()
        touch()
      }
    }
    EVENTS.forEach((e) => window.addEventListener(e, onActivity, { passive: true }))
    const timer = setInterval(() => {
      if (now() - read() > ms) onTimeout()
    }, 30000)

    return () => {
      EVENTS.forEach((e) => window.removeEventListener(e, onActivity))
      clearInterval(timer)
    }
  }, [enabled, ms, onTimeout])
}

export const clearIdle = () => localStorage.removeItem(KEY)
