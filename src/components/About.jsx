import { site } from '../content'
import Picture from './Picture'
import './About.css'

export default function About() {
  return (
    <section className="section about" id="about" aria-labelledby="about-title">
      <div className="container about__grid">
        <div className="about__media" data-reveal>
          <div className="about__image-wrapper">
            {/* TODO: placeholder still from the haldi clip — swap media-src/img/about.jpg for a portrait team/décor photo */}
            <Picture
              name="about"
              alt="Guests laughing and applying haldi in front of a marigold garland backdrop"
              className="about__image"
              sizes="(min-width: 992px) 40vw, 92vw"
            />
          </div>
          <dl className="about__stats">
            {site.stats.map((stat) => (
              <div className="about__stat" key={stat.label}>
                <dt className="about__stat-label">{stat.label}</dt>
                <dd className="about__stat-value">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="about__text" data-reveal style={{ '--i': 1 }}>
          <p className="section-label">About Us</p>
          <h2 className="section-title" id="about-title">
            Where <em>Vision</em> Meets Perfection
          </h2>
          <p className="about__lead">
            At {site.brand.name}, every celebration is a masterpiece — your story, brought to life with meticulous
            attention to detail and an unwavering commitment to luxury.
          </p>
          <p className="about__body">
            From grand royal weddings in the palaces of Rajasthan to intimate soirées under the stars, our team turns
            your vision into an extraordinary reality, blending traditional elegance with contemporary design.
          </p>
          <p className="about__body">
            Our planners, designers and artisans work behind the scenes so you can be fully present in your celebration,
            surrounded by beauty and joy.
          </p>
          <p className="about__signature">
            <span className="about__signature-line" aria-hidden="true" />
            Vihaan &amp; Team
          </p>
        </div>
      </div>
    </section>
  )
}
