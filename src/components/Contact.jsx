import { useState } from 'react'
import './Contact.css'

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    eventType: '',
    message: '',
  })
  const [submitted, setSubmitted] = useState(false)

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setSubmitted(true)
    setTimeout(() => setSubmitted(false), 4000)
  }

  return (
    <section className="contact" id="contact">
      {/* Background decorative image */}
      <div className="contact__bg">
        <img
          src="https://images.unsplash.com/photo-1520854221256-17451cc331bf?w=1600&q=60"
          alt=""
          aria-hidden="true"
          loading="lazy"
        />
      </div>
      <div className="contact__bg-overlay"></div>

      <div className="container">
        <div className="contact__inner">
          {/* Left: Info */}
          <div className="contact__info text-slide-left">
            <span className="section-label">Get In Touch</span>
            <h2 className="contact__heading">
              Let's Create<br /><em>Together</em>
            </h2>
            <p className="contact__desc">
              Ready to transform your vision into an extraordinary celebration? Reach out to us and let's begin crafting your story.
            </p>

            <div className="contact__details">
              <div className="contact__detail-item">
                <div className="detail-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
                  </svg>
                </div>
                <div>
                  <h5>Call Us</h5>
                  <a href="tel:+919876543210">+91 98765 43210</a>
                  <a href="tel:+919876543211">+91 98765 43211</a>
                </div>
              </div>

              <div className="contact__detail-item">
                <div className="detail-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <rect width="20" height="16" x="2" y="4" rx="2"/>
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
                  </svg>
                </div>
                <div>
                  <h5>Email</h5>
                  <a href="mailto:hello@eventsbyvihaan.com">hello@eventsbyvihaan.com</a>
                </div>
              </div>

              <div className="contact__detail-item">
                <div className="detail-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
                    <circle cx="12" cy="10" r="3"/>
                  </svg>
                </div>
                <div>
                  <h5>Location</h5>
                  <span>New Delhi, India</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Form */}
          <div className="contact__form-wrapper scale-reveal">
            <form className="contact__form" onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <input
                    type="text"
                    name="name"
                    id="contact-name"
                    required
                    placeholder=" "
                    value={formData.name}
                    onChange={handleChange}
                  />
                  <label htmlFor="contact-name">Your Name</label>
                </div>
                <div className="form-group">
                  <input
                    type="tel"
                    name="phone"
                    id="contact-phone"
                    required
                    placeholder=" "
                    value={formData.phone}
                    onChange={handleChange}
                  />
                  <label htmlFor="contact-phone">Phone Number</label>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <input
                    type="email"
                    name="email"
                    id="contact-email"
                    required
                    placeholder=" "
                    value={formData.email}
                    onChange={handleChange}
                  />
                  <label htmlFor="contact-email">Email Address</label>
                </div>
                <div className="form-group">
                  <select
                    name="eventType"
                    id="contact-event"
                    required
                    value={formData.eventType}
                    onChange={handleChange}
                  >
                    <option value="" disabled>Select Event Type</option>
                    <option value="wedding">Wedding</option>
                    <option value="engagement">Engagement</option>
                    <option value="corporate">Corporate Event</option>
                    <option value="anniversary">Anniversary</option>
                    <option value="social">Social Gathering</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <textarea
                  name="message"
                  id="contact-message"
                  rows="4"
                  required
                  placeholder=" "
                  value={formData.message}
                  onChange={handleChange}
                ></textarea>
                <label htmlFor="contact-message">Tell us about your dream event</label>
              </div>

              <button
                type="submit"
                className={`contact__submit ${submitted ? 'submitted' : ''}`}
              >
                {submitted ? '✓ Inquiry Sent!' : 'Send Inquiry'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}
