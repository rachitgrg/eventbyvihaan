import { reviews } from '../content'
import { safeHttpsUrl } from '../lib/safe-url'
import { InstagramIcon } from './Icons'
import Ornament from './Ornament'
import './Reviews.css'

export default function Reviews() {
  if (!reviews.length) return null

  return (
    <section className="section reviews" id="reviews" aria-labelledby="reviews-title">
      <div className="container">
        <header className="section-header" data-reveal>
          <p className="section-label">Testimonials</p>
          <h2 className="section-title" id="reviews-title">
            Words of <em>Love</em>
          </h2>
          <Ornament />
        </header>

        <ul className="reviews__grid">
          {reviews.map((review, i) => {
            const reelUrl = safeHttpsUrl(review.instagramUrl ?? review.instagram_url)
            return (
              <li key={review.id} data-reveal style={{ '--i': i % 2 }}>
                <figure className="review-card">
                  {!review.published && <span className="review-card__sample">Sample — replace before launch</span>}
                  <p className="review-card__stars" role="img" aria-label={`Rated ${review.rating} out of 5`}>
                    {'★'.repeat(review.rating)}
                  </p>
                  <blockquote className="review-card__text">
                    <p>“{review.text}”</p>
                  </blockquote>
                  <div className="review-card__footer">
                    <figcaption className="review-card__author">
                      <span className="review-card__avatar" aria-hidden="true">
                        {review.name.charAt(0)}
                      </span>
                      <span>
                        <span className="review-card__name">{review.name}</span>
                        <span className="review-card__event">{review.event}</span>
                      </span>
                    </figcaption>
                    {reelUrl && (
                      <a
                        href={reelUrl}
                        className="review-card__reel"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Watch ${review.name}'s video testimonial on Instagram`}
                        title="Watch video review on Instagram"
                      >
                        <InstagramIcon />
                      </a>
                    )}
                  </div>
                </figure>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
