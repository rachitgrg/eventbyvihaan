import { services } from '../content'
import Ornament from './Ornament'
import MediaCard from './MediaCard'
import './Services.css'

export default function Services() {
  return (
    <section className="section services" id="services" aria-labelledby="services-title">
      <div className="container">
        <header className="section-header" data-reveal>
          <p className="section-label">What We Do</p>
          <h2 className="section-title" id="services-title">
            Our <em>Services</em>
          </h2>
          <Ornament />
          <p className="section-intro">
            Every detail considered, every moment perfected.{' '}
            <span className="hint-hover">Hover over a card to see it come alive.</span>
            <span className="hint-touch">Tap a card to watch it come alive.</span>
          </p>
        </header>

        <ul className="services__grid">
          {services.map((service, i) => (
            <li key={service.id} data-reveal style={{ '--i': i % 3 }}>
              <MediaCard
                className="services__card"
                video={service.video}
                image={service.image}
                sizes="(min-width: 960px) 310px, (min-width: 640px) 31vw, 47vw"
                alt={service.alt}
                label={service.title}
                eager
              >
                <div className="services__label">
                  <p className="services__subtitle">{service.subtitle}</p>
                  <h3 className="services__title">{service.title}</h3>
                  <p className="services__desc">{service.description}</p>
                </div>
              </MediaCard>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
