import { useEffect, useRef, useState } from 'react'
import { site } from '../content'
import ThemeToggle from './ThemeToggle'
import './Navbar.css'

const LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Portfolio', href: '#works' },
  { label: 'FAQ', href: '#faq' },
  { label: 'Contact', href: '#contact' },
]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const toggleRef = useRef(null)
  const menuRef = useRef(null)
  const restoreFocus = useRef(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    const root = document.documentElement
    const outside = document.querySelectorAll('main, footer, [data-outside-menu]')
    const desktop = window.matchMedia('(min-width: 992px)')
    const toggleButton = toggleRef.current

    const close = (refocus) => {
      restoreFocus.current = refocus
      setOpen(false)
    }
    const onKey = (e) => e.key === 'Escape' && close(true)
    const onDesktop = (e) => e.matches && close(false)

    root.classList.add('menu-open')
    outside.forEach((el) => el.setAttribute('inert', ''))
    menuRef.current?.querySelector('a')?.focus()
    document.addEventListener('keydown', onKey)
    desktop.addEventListener('change', onDesktop)

    return () => {
      root.classList.remove('menu-open')
      outside.forEach((el) => el.removeAttribute('inert'))
      document.removeEventListener('keydown', onKey)
      desktop.removeEventListener('change', onDesktop)
      if (restoreFocus.current) toggleButton?.focus()
    }
  }, [open])

  const onToggle = () => {
    restoreFocus.current = open
    setOpen(!open)
  }
  const onNavigate = () => {
    restoreFocus.current = false
    setOpen(false)
  }

  const classes = ['navbar', scrolled && 'navbar--scrolled', open && 'navbar--open'].filter(Boolean).join(' ')

  return (
    <header className={classes}>
      <div className="navbar__inner">
        <a href="#top" className="navbar__brand" onClick={onNavigate}>
          <span className="navbar__brand-accent">{site.brand.lead}</span> {site.brand.rest}
        </a>

        <nav className="navbar__nav" aria-label="Main">
          <div id="site-menu" ref={menuRef} className="navbar__menu">
            {LINKS.map((link) => (
              <a key={link.href} href={link.href} className="navbar__link" onClick={onNavigate}>
                {link.label}
              </a>
            ))}
            <a href="#contact" className="navbar__cta" onClick={onNavigate}>
              Enquire Now
            </a>
          </div>
        </nav>

        <div className="navbar__controls">
          <ThemeToggle />
          <button
            ref={toggleRef}
            type="button"
            className="navbar__toggle"
            onClick={onToggle}
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>
    </header>
  )
}
