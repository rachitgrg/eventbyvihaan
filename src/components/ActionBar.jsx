import { site, whatsappLink } from '../content'
import { PhoneIcon, WhatsAppIcon } from './Icons'
import './ActionBar.css'

// Phones: sticky Call · WhatsApp · Enquire bar. Desktop: floating WhatsApp button.
export default function ActionBar() {
  const phone = site.contact.phones?.[0]
  const wa = whatsappLink()

  return (
    <div data-outside-menu>
      <nav className="action-bar" aria-label="Quick contact">
        {phone?.tel && (
          <a className="action-bar__item" href={`tel:${phone.tel}`}>
            <PhoneIcon />
            <span>Call</span>
          </a>
        )}
        <a className="action-bar__item" href={wa} target="_blank" rel="noopener noreferrer">
          <WhatsAppIcon />
          <span>WhatsApp</span>
        </a>
        <a className="action-bar__item action-bar__item--primary" href="#contact">
          <span>Enquire</span>
        </a>
      </nav>

      <a className="wa-float" href={wa} target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp">
        <WhatsAppIcon width={28} height={28} />
      </a>
    </div>
  )
}
