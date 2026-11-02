import { site } from '../content'
import Ornament from '../components/Ornament'

const YEAR = new Date().getFullYear()

// Shell for the static pages (privacy, terms, 404). Rendered at build time and
// shipped without JavaScript.
export default function PageLayout({ title, updated, children }) {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <header className="page-header">
        <div className="container page-header__inner">
          <a href="/" className="page-header__brand">
            <span className="page-header__accent">{site.brand.lead}</span> {site.brand.rest}
          </a>
          <a href="/" className="page-header__back">
            ← Back to home
          </a>
        </div>
      </header>
      <main id="main" className="page-main">
        <article className="container page-article">
          <h1 className="page-title">{title}</h1>
          <Ornament />
          {updated && <p className="page-updated">Last updated: {updated}</p>}
          {children}
        </article>
      </main>
      <footer className="page-footer">
        <div className="container page-footer__inner">
          <p>
            &copy; {YEAR} {site.brand.name}
          </p>
          <p>
            <a href="/privacy">Privacy</a> · <a href="/terms">Terms</a>
          </p>
        </div>
      </footer>
    </>
  )
}
