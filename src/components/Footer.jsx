import './Footer.css'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        {/* Top CTA Banner */}
        <div className="footer__cta reveal-section">
          <h2 className="footer__cta-heading">
            Ready to Create Something<br /><em>Extraordinary</em>?
          </h2>
          <a href="#contact" className="footer__cta-btn">
            Start Your Journey
          </a>
        </div>

        <div className="footer__divider"></div>

        <div className="footer__grid">
          <div className="footer__brand">
            <h3><span className="brand-gold">Events</span> By Vihaan</h3>
            <p>Curating extraordinary luxury experiences and unforgettable celebrations across India and beyond.</p>
          </div>

          <div className="footer__nav">
            <h5>Quick Links</h5>
            <a href="#home">Home</a>
            <a href="#about">About</a>
            <a href="#services">Services</a>
            <a href="#works">Portfolio</a>
            <a href="#contact">Contact</a>
          </div>

          <div className="footer__nav">
            <h5>Services</h5>
            <a href="#services">Luxury Weddings</a>
            <a href="#services">Corporate Events</a>
            <a href="#services">Destination Events</a>
            <a href="#services">Floral & Décor</a>
          </div>

          <div className="footer__social">
            <h5>Follow Us</h5>
            <div className="social-links">
              <a href="#" aria-label="Instagram" className="social-link">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <rect width="20" height="20" x="2" y="2" rx="5"/>
                  <circle cx="12" cy="12" r="5"/>
                  <circle cx="17.5" cy="6.5" r="1.5" fill="currentColor" stroke="none"/>
                </svg>
              </a>
              <a href="#" aria-label="Facebook" className="social-link">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
                </svg>
              </a>
              <a href="#" aria-label="YouTube" className="social-link">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58A2.78 2.78 0 0 0 3.4 19.6C5.12 20 12 20 12 20s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z"/>
                  <polygon points="9.75 15.02 15.5 12 9.75 8.98"/>
                </svg>
              </a>
            </div>
          </div>
        </div>

        <div className="footer__bottom">
          <p>&copy; {new Date().getFullYear()} Events By Vihaan. All rights reserved.</p>
          <p className="footer__legal">
            <a href="#">Privacy Policy</a>
            <span>·</span>
            <a href="#">Terms of Service</a>
          </p>
        </div>
      </div>
    </footer>
  )
}
