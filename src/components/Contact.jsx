import { useState } from 'react'
import { site, whatsappLink } from '../content'
import formOptions from '../content/form.json'
import { MailIcon, PhoneIcon, PinIcon } from './Icons'
import './Contact.css'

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

export default function Contact() {
  const [form, setForm] = useState(EMPTY)

  const onChange = (e) => {
    const { name, type, checked, value } = e.target
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value })
  }

  // Until the lead API exists, hand the enquiry to WhatsApp so it actually reaches the team.
  const onSubmit = (e) => {
    e.preventDefault()
    const lines = [
      'New enquiry from the website',
      `Name: ${form.name}`,
      `Phone: ${form.phone}`,
      `Email: ${form.email}`,
      `Event: ${form.eventType}`,
      form.eventDate && `Date: ${form.eventDate}`,
      form.city && `City: ${form.city}`,
      form.guests && `Guests: ${form.guests}`,
      form.budget && `Budget: ${form.budget}`,
      form.message && `Message: ${form.message}`,
    ]
    window.open(whatsappLink(lines.filter(Boolean).join('\n')), '_blank', 'noopener')
  }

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
          <form className="contact__form" onSubmit={onSubmit}>
            <div className="form-row">
              <Field id="contact-name" label="Your name *">
                <input type="text" name="name" id="contact-name" required maxLength={100} autoComplete="name" placeholder=" " value={form.name} onChange={onChange} />
              </Field>
              <Field id="contact-phone" label="Phone number *">
                <input type="tel" name="phone" id="contact-phone" required maxLength={20} autoComplete="tel" inputMode="tel" placeholder=" " value={form.phone} onChange={onChange} />
              </Field>
            </div>

            <div className="form-row">
              <Field id="contact-email" label="Email address *">
                <input type="email" name="email" id="contact-email" required maxLength={254} autoComplete="email" placeholder=" " value={form.email} onChange={onChange} />
              </Field>
              <Field id="contact-event" label="Event type *" raised>
                <Select id="contact-event" name="eventType" value={form.eventType} onChange={onChange} options={formOptions.eventTypes} required />
              </Field>
            </div>

            <div className="form-row">
              <Field id="contact-date" label="Event date" raised>
                <input type="date" name="eventDate" id="contact-date" value={form.eventDate} onChange={onChange} />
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

            <button type="submit" className="btn btn--primary contact__submit">
              Send Enquiry on WhatsApp
            </button>
            <p className="form-note">* required</p>
          </form>
        </div>
      </div>
    </section>
  )
}
