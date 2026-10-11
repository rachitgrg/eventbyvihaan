import { useRef, useEffect } from 'react'
import './Reviews.css'

const reviews = [
  {
    text: 'Events By Vihaan turned our dream wedding into an absolute fairy tale. Every single detail was immaculate — from the floral canopy to the fairy lights reflecting on the lake. Our guests are still talking about it.',
    name: 'Anjali & Rahul Mehta',
    event: 'Destination Wedding · Udaipur',
    rating: 5,
  },
  {
    text: 'Working with Vihaan\'s team for our corporate gala was a seamless experience. They understood our brand perfectly and delivered an event that was both elegant and impactful. Truly world-class service.',
    name: 'Karan M., CEO',
    event: 'Corporate Excellence Awards · Mumbai',
    rating: 5,
  },
  {
    text: 'From the mehndi ceremony to the reception, everything was flawlessly coordinated. The décor was breathtaking, and the team handled every last-minute change with grace and professionalism.',
    name: 'Priya & Arjun Singh',
    event: 'Royal Wedding · Jaipur',
    rating: 5,
  },
  {
    text: 'Our 25th anniversary celebration was made extraordinary by Events By Vihaan. The surprise elements they incorporated brought tears of joy. I couldn\'t have imagined anything more perfect.',
    name: 'Sunita Sharma',
    event: 'Silver Jubilee Anniversary · Delhi',
    rating: 5,
  },
]

export default function Reviews() {
  const trackRef = useRef(null)

  useEffect(() => {
    // 3D tilt on review cards
    const cards = trackRef.current?.querySelectorAll('.review-card')
    if (!cards) return

    const handlers = []
    cards.forEach((card) => {
      const onMove = (e) => {
        const rect = card.getBoundingClientRect()
        const x = (e.clientX - rect.left) / rect.width - 0.5
        const y = (e.clientY - rect.top) / rect.height - 0.5
        card.style.transform = `perspective(800px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg)`
        // Glare effect
        const glare = card.querySelector('.review-card__glare')
        if (glare) {
          glare.style.background = `radial-gradient(circle at ${(x + 0.5) * 100}% ${(y + 0.5) * 100}%, rgba(201,169,110,0.12), transparent 60%)`
        }
      }
      const onLeave = () => {
        card.style.transform = 'perspective(800px) rotateY(0deg) rotateX(0deg)'
        const glare = card.querySelector('.review-card__glare')
        if (glare) glare.style.background = 'transparent'
      }
      card.addEventListener('mousemove', onMove)
      card.addEventListener('mouseleave', onLeave)
      handlers.push(() => {
        card.removeEventListener('mousemove', onMove)
        card.removeEventListener('mouseleave', onLeave)
      })
    })

    return () => handlers.forEach((fn) => fn())
  }, [])

  return (
    <section className="reviews" id="reviews">
      <div className="container">
        <div className="reviews__header reveal-section">
          <span className="section-label">Testimonials</span>
          <h2 className="reviews__heading">
            Words of <em>Love</em>
          </h2>
        </div>

        <div className="reviews__track stagger-group" ref={trackRef}>
          {reviews.map((review, i) => (
            <div className="review-card stagger-item" key={i}>
              <div className="review-card__glare"></div>
              <div className="review-card__stars">
                {Array.from({ length: review.rating }).map((_, j) => (
                  <span key={j} className="star">★</span>
                ))}
              </div>
              <p className="review-card__text">"{review.text}"</p>
              <div className="review-card__author">
                <div className="review-card__avatar">
                  {review.name.charAt(0)}
                </div>
                <div>
                  <h4 className="review-card__name">{review.name}</h4>
                  <span className="review-card__event">{review.event}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
