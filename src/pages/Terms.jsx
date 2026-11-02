import { site } from '../content'
import PageLayout from './PageLayout'

// TODO(owner): have a lawyer review before launch.
export default function Terms() {
  const { brand, contact } = site

  return (
    <PageLayout title="Terms of Use" updated="3 November 2026">
      <p className="page-lead">
        These terms apply to your use of this website, operated by {brand.name}. By using the site you agree to
        them. If you do not agree, please do not use the site.
      </p>

      <h2>1. Information on this site</h2>
      <p>
        The content on this website — including descriptions of services, photographs and videos — is for general
        information and to showcase our work. We try to keep it accurate and up to date, but it does not form an
        offer or a contract.
      </p>

      <h2>2. Enquiries and bookings</h2>
      <p>
        Sending an enquiry does not create a booking or any obligation for you or for us. Any quote we send is valid
        for the period stated in it. A booking is confirmed only when both sides sign a written agreement (and any
        advance stated in it is paid). That agreement — not these terms — governs the services, pricing,
        cancellations and refunds for your event.
      </p>

      <h2>3. Photos, videos and other content</h2>
      <p>
        All text, design, logos, photographs and videos on this site belong to {brand.name} or are used with the
        permission of their owners. You may view and share links to our pages, but you may not copy, download,
        republish or use our content commercially without our written permission.
      </p>

      <h2>4. Acceptable use</h2>
      <p>
        Please do not misuse the site — for example by submitting false or someone else&rsquo;s details, sending
        spam, attempting to break its security, or using automated tools to scrape it.
      </p>

      <h2>5. Links to other websites</h2>
      <p>
        We may link to other sites such as WhatsApp or social media. We are not responsible for their content or
        privacy practices.
      </p>

      <h2>6. Liability</h2>
      <p>
        The website is provided &ldquo;as is&rdquo;. To the extent the law allows, we are not liable for any loss
        arising from using the website or relying on its content. Nothing in these terms limits liability that
        cannot be limited under Indian law. Our responsibilities for an event are set out in its signed agreement.
      </p>

      <h2>7. Privacy</h2>
      <p>
        How we handle personal data is explained in our <a href="/privacy">Privacy Policy</a>.
      </p>

      <h2>8. Governing law</h2>
      <p>
        These terms are governed by the laws of India. Courts in New Delhi have exclusive jurisdiction over any
        dispute about them.
      </p>

      <h2>9. Contact</h2>
      <p>
        Questions about these terms: <a href={`mailto:${contact.email}`}>{contact.email}</a>.
      </p>
    </PageLayout>
  )
}
