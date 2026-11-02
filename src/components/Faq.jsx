import { faq } from '../content'
import Ornament from './Ornament'
import './Faq.css'

// Native <details>: works without JS and every answer is in the HTML for search engines.
export default function Faq() {
  return (
    <section className="section faq" id="faq" aria-labelledby="faq-title">
      <div className="container faq__inner">
        <header className="section-header" data-reveal>
          <p className="section-label">FAQ</p>
          <h2 className="section-title" id="faq-title">
            Questions, <em>Answered</em>
          </h2>
          <Ornament />
        </header>

        <div className="faq__list" data-reveal>
          {faq.items.map((item) => (
            <details className="faq__item" key={item.q}>
              <summary className="faq__question">
                <h3>{item.q}</h3>
              </summary>
              <p className="faq__answer">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
