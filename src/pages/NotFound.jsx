import { site, whatsappLink } from '../content'
import PageLayout from './PageLayout'

export default function NotFound() {
  return (
    <PageLayout title="Page not found">
      <p className="page-lead">
        Sorry, the page you were looking for doesn&rsquo;t exist or has moved. Let&rsquo;s get you back to planning
        something beautiful.
      </p>
      <p className="page-actions">
        <a className="btn btn--primary" href="/">
          Go to the home page
        </a>
        <a className="btn btn--outline" href={whatsappLink()} target="_blank" rel="noopener noreferrer">
          WhatsApp {site.brand.name}
        </a>
      </p>
    </PageLayout>
  )
}
