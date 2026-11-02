import { process } from '../content'
import Ornament from './Ornament'
import './Process.css'

export default function Process() {
  return (
    <section className="section process" id="process" aria-labelledby="process-title">
      <div className="container">
        <header className="section-header" data-reveal>
          <p className="section-label">How We Work</p>
          <h2 className="section-title" id="process-title">
            From First Call to <em>Vidaai</em>
          </h2>
          <Ornament />
        </header>

        <ol className="process__steps">
          {process.steps.map((step, i) => (
            <li className="process__step" key={step.title} data-reveal style={{ '--i': i }}>
              <span className="process__number" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className="process__title">{step.title}</h3>
              <p className="process__text">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
