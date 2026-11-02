import { useState } from 'react'
import { site, whatsappLink } from '../content'
import { MailIcon, PhoneIcon, PinIcon } from './Icons'
import './Contact.css'

const EVENT_TYPES = ['Wedding', 'Engagement', 'Sangeet / Mehendi', 'Anniversary', 'Corporate event', 'Other']

const EMPTY = { name: '', phone: '', email: '', eventType: '', message: '' }

export default function Contact() {
  const [form, setForm] = useState(EMPTY)

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  // Until the lead API exists, hand the enquiry to WhatsApp so it actually reaches the team.
  const onSubmit = (e) => {
    e.preventDefault()
    const text = [
      `New enquiry from the website`,
      `Name: ${form.name}`,
      `Phone: ${form.phone}`,
      `Email: ${form.email}`,
      `Event: ${form.eventType}`,
      form.message && `Message: ${form.message}`,
    ]
      .filter(Boolean)
      .join('\n')
    window.open(whatsappLink(text), '_blank', 'noopener')
  }

  return (
    <section className="section contact" id="contact" aria-labelledby="contact-title">
      <div className="container contact__inner">
        <div className="contact__info" data-reveal>
          <p className="section-label">Get In Touch</p>
          <h2 className="section-title contact__title" id="contact-title">
            Let&rsquo;s Create <em>Together</em>
          </h2>
          <p className="contact__desc">
            Ready to turn your vision into an extraordinary celebration? Tell us a little about it and we&rsquo;ll get
            back to you within a day.
          </p>

          <ul className="contact__details">
            <li className="contact__detail">
              <span className="contact__icon">
                <PhoneIcon />
              </span>
              <span>
                <span className="contact__detail-label">Call us</span>
                {site.contact.phones.map((p) => (
                  <a key={p.tel} href={`tel:${p.tel}`}>
                    {p.display}
                  </a>
                ))}
              </span>
            </li>
            <li className="contact__detail">
              <span className="contact__icon">
                <MailIcon />
              </span>
              <span>
                <span className="contact__detail-label">Email</span>
                <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
              </span>
            </li>
            <li className="contact__detail">
              <span className="contact__icon">
                <PinIcon />
              </span>
              <span>
                <span className="contact__detail-label">Location</span>
                <span>{site.address.display}</span>
              </span>
            </li>
          </ul>
        </div>

        <div className="contact__form-wrapper" data-reveal style={{ '--i': 1 }}>
          <form className="contact__form" onSubmit={onSubmit}>
            <div className="form-row">
              <div className="form-group">
                <input type="text" name="name" id="contact-name" required maxLength={100} autoComplete="name" placeholder=" " value={form.name} onChange={onChange} />
                <label htmlFor="contact-name">Your name</label>
              </div>
              <div className="form-group">
                <input type="tel" name="phone" id="contact-phone" required maxLength={20} autoComplete="tel" inputMode="tel" placeholder=" " value={form.phone} onChange={onChange} />
                <label htmlFor="contact-phone">Phone number</label>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <input type="email" name="email" id="contact-email" required maxLength={254} autoComplete="email" placeholder=" " value={form.email} onChange={onChange} />
                <label htmlFor="contact-email">Email address</label>
              </div>
              <div className="form-group form-group--select">
                <label htmlFor="contact-event">Event type</label>
                <select name="eventType" id="contact-event" required value={form.eventType} onChange={onChange}>
                  <option value="" disabled>
                    Select…
                  </option>
                  {EVENT_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <textarea name="message" id="contact-message" rows="4" maxLength={2000} placeholder=" " value={form.message} onChange={onChange} />
              <label htmlFor="contact-message">Tell us about your dream event</label>
            </div>

            <button type="submit" className="btn btn--primary contact__submit">
              Send Enquiry on WhatsApp
            </button>
          </form>
        </div>
      </div>
    </section>
  )
}
