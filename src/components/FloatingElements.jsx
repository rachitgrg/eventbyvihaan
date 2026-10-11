import './FloatingElements.css'

export default function FloatingElements() {
  return (
    <div className="floating-elements" aria-hidden="true">
      {/* Ambient light orbs */}
      <div className="orb orb--1"></div>
      <div className="orb orb--2"></div>
      <div className="orb orb--3"></div>
      {/* Floating particles */}
      <div className="particle particle--1"></div>
      <div className="particle particle--2"></div>
      <div className="particle particle--3"></div>
      <div className="particle particle--4"></div>
      <div className="particle particle--5"></div>
      <div className="particle particle--6"></div>
    </div>
  )
}
