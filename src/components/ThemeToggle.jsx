import { MoonIcon, SunIcon } from './Icons'

// Both icons are rendered; CSS shows the right one for the active theme, so
// the server HTML never disagrees with the client.
export default function ThemeToggle({ className = '' }) {
  const toggle = () => {
    const root = document.documentElement
    const current =
      root.dataset.theme ||
      (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    const next = current === 'dark' ? 'light' : 'dark'
    root.dataset.theme = next
    try {
      localStorage.setItem('theme', next)
    } catch {
      // Storage blocked (private mode); the choice just won't persist.
    }
  }

  return (
    <button type="button" className={`theme-toggle ${className}`} onClick={toggle} aria-label="Switch light or dark theme">
      <MoonIcon className="theme-toggle__moon" />
      <SunIcon className="theme-toggle__sun" />
    </button>
  )
}
