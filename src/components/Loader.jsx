import { useEffect, useState } from 'react'
import './Loader.css'

export default function Loader({ onComplete }) {
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      setHidden(true)
      if (onComplete) onComplete()
    }, 2800)
    // Prevent scrolling while loader is visible
    document.body.style.overflow = 'hidden'
    return () => {
      clearTimeout(timer)
      document.body.style.overflow = ''
    }
  }, [])

  useEffect(() => {
    if (hidden) {
      document.body.style.overflow = ''
    }
  }, [hidden])

  if (hidden) return null

  return (
    <div className="loader">
      <div className="loader-inner">
        <div className="loader-line loader-line-top"></div>
        <div className="loader-content">
          <span className="loader-label">EST. 2024</span>
          <h1 className="loader-brand">Events By Vihaan</h1>
          <p className="loader-tagline">Luxury Events & Celebrations</p>
        </div>
        <div className="loader-line loader-line-bottom"></div>
        <div className="loader-progress">
          <div className="loader-bar"></div>
        </div>
      </div>
    </div>
  )
}
