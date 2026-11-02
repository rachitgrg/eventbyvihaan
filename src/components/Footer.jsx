import { services, site } from '../content'
import Ornament from './Ornament'
import { FacebookIcon, InstagramIcon, YoutubeIcon } from './Icons'
import './Footer.css'

const YEAR = new Date().getFullYear()

const SOCIALS = [
  { key: 'instagram', label: 'Instagram', Icon: InstagramIcon },
  { key: 'facebook', label: 'Facebook', Icon: FacebookIcon },
  { key: 'youtube', label: 'YouTube', Icon: YoutubeIcon },
].filter((s) => site.socials[s.key])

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

          <div className="footer__col">
            <h3 className="footer__heading">Contact</h3>
            {site.contact.phones.map((p) => (
              <a key={p.tel} href={`tel:${p.tel}`}>
                {p.display}
              </a>
            ))}
            <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
            {SOCIALS.length > 0 && (
              <div className="footer__social">
                {SOCIALS.map(({ key, label, Icon }) => (
                  <a key={key} href={site.socials[key]} aria-label={label} className="footer__social-link" target="_blank" rel="noopener noreferrer">
                    <Icon />
                  </a>
                ))}
              </div>
            )}
          </div>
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
