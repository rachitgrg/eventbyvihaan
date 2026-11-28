import { useEffect, useRef, useState } from 'react'
import { site, whatsappLink } from '../content'
import formOptions from '../content/form.json'
import { renderTurnstile, resetTurnstile } from '../lib/turnstile'
import { MailIcon, PhoneIcon, PinIcon } from './Icons'
import './Contact.css'

const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY

const EMPTY = {
  name: '',
  phone: '',
  email: '',
  eventType: '',
  eventDate: '',
  city: '',
  guests: '',
  budget: '',
  message: '',
  consent: false,
  website: '', // honeypot
}

function Field({ id, label, children, raised = false }) {
  return (
    <div className={`form-group ${raised ? 'form-group--raised' : ''}`}>
      {children}
      <label htmlFor={id}>{label}</label>
    </div>
  )
}

function Select({ id, name, value, onChange, options, required = false }) {
  return (
    <select id={id} name={name} value={value} onChange={onChange} required={required}>
      <option value="">{required ? 'Select…' : 'Select (optional)'}</option>
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  )
}

// Fallback message if the API is unreachable: the visitor can still send it on WhatsApp.
function enquiryText(form) {
  return [
    'New enquiry from the website',
    `Name: ${form.name}`,
    `Phone: ${form.phone}`,
    form.email && `Email: ${form.email}`,
    `Event: ${form.eventType}`,
    form.eventDate && `Date: ${form.eventDate}`,
    form.city && `City: ${form.city}`,
    form.guests && `Guests: ${form.guests}`,
    form.budget && `Budget: ${form.budget}`,
    form.message && `Message: ${form.message}`,
  ]
    .filter(Boolean)
    .join('\n')
}

export default function Contact() {
  const [form, setForm] = useState(EMPTY)
  const [status, setStatus] = useState({ state: 'idle' }) // idle | sending | success | error
  const [invalid, setInvalid] = useState([])
  const [token, setToken] = useState(null)
  const formRef = useRef(null)
  const captchaRef = useRef(null)
  const widgetId = useRef(null)

  // Load Turnstile only when the form is about to scroll into view.
  useEffect(() => {
    if (!SITE_KEY) return
    const el = captchaRef.current
    let cancelled = false
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        io.disconnect()
        renderTurnstile(el, SITE_KEY, setToken)
          .then((id) => {
            if (cancelled) window.turnstile?.remove(id)
            else widgetId.current = id
          })
          .catch(() =>
            setStatus({ state: 'error', message: 'Our spam protection could not load.' }),
          )
      },
      { rootMargin: '400px' },
    )
    io.observe(formRef.current)
    return () => {
      cancelled = true
      io.disconnect()
      if (widgetId.current != null) window.turnstile?.remove(widgetId.current)
    }
  }, [])

  const onChange = (e) => {
    const { name, type, checked, value } = e.target
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value })
    if (invalid.includes(name)) setInvalid(invalid.filter((f) => f !== name))
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    if (status.state === 'sending') return
    if (SITE_KEY && !token) {
      setStatus({ state: 'error', message: 'Please complete the “verify you are human” check first.' })
      return
    }
    setStatus({ state: 'sending' })
    try {
      const res = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, turnstileToken: token ?? '' }),
      })
      const body = await res.json().catch(() => ({}))
      if (res.ok) {
        setStatus({ state: 'success' })
        setForm(EMPTY)
        setInvalid([])
      } else {
        setInvalid(body.fields ?? [])
        setStatus({ state: 'error', message: body.error || 'Something went wrong. Please try again.' })
      }
    } catch {
      setStatus({ state: 'error', message: 'You seem to be offline. Please try again.' })
    } finally {
      // Turnstile tokens are single-use.
      setToken(null)
      resetTurnstile(widgetId.current)
    }
  }

  const aria = (name) => (invalid.includes(name) ? { 'aria-invalid': true } : {})

  return (
    <section className="section contact on-dark" id="contact" aria-labelledby="contact-title">
      <div className="container contact__inner">
        <div className="contact__info" data-reveal>
          <p className="section-label">Get In Touch</p>
          <h2 className="section-title contact__title" id="contact-title">
            Let&rsquo;s Create <em>Together</em>
          </h2>
          <p className="contact__desc">
            Tell us a little about your celebration and we&rsquo;ll get back to you within a day with ideas and a
            tailored quote.
          </p>

          <ul className="contact__details">
            <li className="contact__detail">
              <span className="contact__icon">
                <PhoneIcon />
              </span>
              <span>
                <span className="contact__detail-label">Call or WhatsApp</span>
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
                <span className="contact__detail-label">Based in</span>
                <span>{site.address.display}</span>
              </span>
            </li>
          </ul>
        </div>

        <div className="contact__form-wrapper" data-reveal style={{ '--i': 1 }}>
          <form ref={formRef} className="contact__form" onSubmit={onSubmit}>
            <div className="form-row">
              <Field id="contact-name" label="Your name *">
                <input type="text" name="name" id="contact-name" required maxLength={100} autoComplete="name" placeholder=" " value={form.name} onChange={onChange} {...aria('name')} />
              </Field>
              <Field id="contact-phone" label="Mobile number *">
                <input type="tel" name="phone" id="contact-phone" required maxLength={20} autoComplete="tel" inputMode="tel" placeholder=" " value={form.phone} onChange={onChange} {...aria('phone')} />
              </Field>
            </div>

            <div className="form-row">
              <Field id="contact-email" label="Email address">
                <input type="email" name="email" id="contact-email" maxLength={254} autoComplete="email" placeholder=" " value={form.email} onChange={onChange} {...aria('email')} />
              </Field>
              <Field id="contact-event" label="Event type *" raised>
                <Select id="contact-event" name="eventType" value={form.eventType} onChange={onChange} options={formOptions.eventTypes} required />
              </Field>
            </div>

            <div className="form-row">
              <Field id="contact-date" label="Event date" raised>
                <input type="date" name="eventDate" id="contact-date" value={form.eventDate} onChange={onChange} {...aria('eventDate')} />
              </Field>
              <Field id="contact-city" label="City / venue">
                <input type="text" name="city" id="contact-city" maxLength={80} autoComplete="address-level2" placeholder=" " value={form.city} onChange={onChange} />
              </Field>
            </div>

            <div className="form-row">
              <Field id="contact-guests" label="Guests" raised>
                <Select id="contact-guests" name="guests" value={form.guests} onChange={onChange} options={formOptions.guestRanges} />
              </Field>
              <Field id="contact-budget" label="Budget" raised>
                <Select id="contact-budget" name="budget" value={form.budget} onChange={onChange} options={formOptions.budgetRanges} />
              </Field>
            </div>

            <Field id="contact-message" label="Tell us about your dream event">
              <textarea name="message" id="contact-message" rows="3" maxLength={2000} placeholder=" " value={form.message} onChange={onChange} />
            </Field>

            <label className="form-consent">
              <input type="checkbox" name="consent" required checked={form.consent} onChange={onChange} />
              <span>
                I agree that {site.brand.name} may use these details to respond to my enquiry, as described in the{' '}
                <a href="/privacy">Privacy Policy</a>. *
              </span>
            </label>

            {/* Honeypot: hidden from people and assistive tech; bots fill it in */}
            <div className="form-hp" aria-hidden="true">
              <label htmlFor="contact-website">Website</label>
              <input type="text" id="contact-website" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={onChange} />
            </div>

            <div ref={captchaRef} className="form-captcha" />

            <button type="submit" className="btn btn--primary contact__submit" disabled={status.state === 'sending'}>
              {status.state === 'sending' ? 'Sending…' : 'Send Enquiry'}
            </button>

            <div aria-live="polite">
              {status.state === 'success' && (
                <p className="form-status form-status--success">
                  Thank you! Your enquiry has reached our team — we&rsquo;ll be in touch within a day.
                </p>
              )}
              {status.state === 'error' && (
                <p className="form-status form-status--error" role="alert">
                  {status.message}{' '}
                  <a href={whatsappLink(enquiryText(form))} target="_blank" rel="noopener noreferrer">
                    Send it on WhatsApp instead
                  </a>
                  .
                </p>
              )}
            </div>
            <p className="form-note">* required</p>
          </form>
        </div>
      </div>
    </section>
  )
}
