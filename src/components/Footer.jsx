import { services, site } from '../content'
import Ornament from './Ornament'
import { FacebookIcon, InstagramIcon, YoutubeIcon } from './Icons'
import './Footer.css'

const YEAR = new Date().getFullYear()

// Build a flat list of social links.
// instagram can be an array of { handle, url } objects or a plain URL string.
function buildSocials() {
  const list = []
  const { instagram, facebook, youtube } = site.socials
  if (Array.isArray(instagram)) {
    instagram.forEach((ig, i) => {
      if (!ig?.url) return
      const handle = ig.handle ? `@${ig.handle}` : 'Instagram'
      list.push({ key: `instagram-${i}`, href: ig.url, text: handle, label: `Instagram ${handle}`, Icon: InstagramIcon })
    })
  } else if (instagram) {
    list.push({ key: 'instagram', href: instagram, text: 'Instagram', label: 'Instagram', Icon: InstagramIcon })
  }
  if (facebook) list.push({ key: 'facebook', href: facebook, text: 'Facebook', label: 'Facebook', Icon: FacebookIcon })
  if (youtube) list.push({ key: 'youtube', href: youtube, text: 'YouTube', label: 'YouTube', Icon: YoutubeIcon })
  return list
}

const SOCIALS = buildSocials()

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__cta" data-reveal>
          <h2 className="footer__cta-title">
            Ready to Create Something <em className="foil">Extraordinary</em>?
          </h2>
          <Ornament />
          <a href="#contact" className="btn btn--outline footer__cta-btn">
            Start Your Journey
          </a>
        </div>

        <div className="footer__grid">
          <div className="footer__brand">
            <p className="footer__brand-name">
              <span className="footer__brand-accent">{site.brand.lead}</span> {site.brand.rest}
            </p>
            <p>Luxury wedding planning, décor and celebrations from {site.address.locality}, across India.</p>
          </div>

          <nav className="footer__col" aria-label="Footer">
            <h3 className="footer__heading">Explore</h3>
            <a href="#about">About</a>
            <a href="#services">Services</a>
            <a href="#works">Portfolio</a>
            <a href="#contact">Contact</a>
          </nav>

          <div className="footer__col">
            <h3 className="footer__heading">Services</h3>
            {services.slice(0, 4).map((s) => (
              <a key={s.id} href="#services">
                {s.title}
              </a>
            ))}
          </div>

          <div className="footer__col footer__col--contact">
            <h3 className="footer__heading">Contact</h3>
            {site.contact.phones.map((p) => (
              <a key={p.tel} href={`tel:${p.tel}`}>
                {p.display}
              </a>
            ))}
            <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
          </div>

          {SOCIALS.length > 0 && (
            <div className="footer__col footer__col--follow">
              <h3 className="footer__heading">Follow Us</h3>
              <ul className="footer__social-list">
                {SOCIALS.map(({ key, href, text, label, Icon }) => (
                  <li key={key}>
                    <a
                      href={href}
                      aria-label={label}
                      className="footer__social-item"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span className="footer__social-icon" aria-hidden="true">
                        <Icon />
                      </span>
                      <span className="footer__social-text">{text}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="footer__bottom">
          <p>
            &copy; {YEAR} {site.brand.name}. All rights reserved.
          </p>
          <p className="footer__legal">
            <a href="/privacy">Privacy Policy</a>
            <a href="/terms">Terms of Use</a>
          </p>
        </div>
      </div>
    </footer>
  )
}
