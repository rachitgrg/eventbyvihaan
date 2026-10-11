import './About.css'

export default function About() {
  return (
    <section className="about" id="about">
      <div className="container">
        {/* Top Decorative */}
        <div className="about__top reveal-section">
          <span className="section-label">About Us</span>
          <h2 className="about__heading">
            Where <em>Vision</em> Meets<br />Perfection
          </h2>
        </div>

        <div className="about__grid">
          {/* Left: Image with parallax */}
          <div className="about__image-col text-slide-left">
            <div className="about__image-wrapper">
              <img 
                src="https://images.unsplash.com/photo-1519167758481-83f550bb49b3?q=80&w=1200" 
                alt="Luxury Event Decoration"
                className="about__video"
              />
              <div className="about__image-accent"></div>
            </div>
            <div className="about__stats">
              <div className="about__stat">
                <span className="stat-number">500+</span>
                <span className="stat-label">Events Curated</span>
              </div>
              <div className="about__stat">
                <span className="stat-number">8+</span>
                <span className="stat-label">Years of Excellence</span>
              </div>
            </div>
          </div>

          {/* Right: Text Content */}
          <div className="about__text-col text-slide-right">
            <p className="about__lead">
              At Events By Vihaan, we believe that every celebration should be a masterpiece — a reflection of your unique story, brought to life with meticulous attention to detail and an unwavering commitment to luxury.
            </p>
            <p className="about__body">
              From grand royal weddings in the palaces of Rajasthan to intimate soirées under the stars, our team transforms your vision into an extraordinary reality. We blend traditional elegance with contemporary design, ensuring that every moment is flawlessly orchestrated.
            </p>
            <p className="about__body">
              Our dedicated team of planners, designers, and artisans work tirelessly behind the scenes so you can be fully present in your celebration, surrounded by beauty and joy.
            </p>

            <div className="about__signature">
              <div className="signature-line"></div>
              <span>Vihaan & Team</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
