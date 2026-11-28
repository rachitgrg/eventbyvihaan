import { site } from '../content'
import PageLayout from './PageLayout'

// TODO(owner): have a lawyer review before launch; fill in the Grievance Officer
// and confirm the Supabase region you choose.
const UPDATED = '3 November 2026'

export default function Privacy() {
  const { brand, contact, address } = site
  const email = contact.email

  return (
    <PageLayout title="Privacy Policy" updated={UPDATED}>
      <p className="page-lead">
        This policy explains, in plain language, what personal data {brand.name} (&ldquo;we&rdquo;, &ldquo;us&rdquo;)
        collects through this website, why, and the rights you have under India&rsquo;s Digital Personal Data
        Protection Act, 2023 (&ldquo;DPDP Act&rdquo;). For the purposes of the DPDP Act we are the{' '}
        <strong>Data Fiduciary</strong> for the data you give us.
      </p>

      <h2>1. What we collect</h2>
      <p>When you send an enquiry we collect only what you type into the form:</p>
      <ul>
        <li>your name, phone number and email address;</li>
        <li>event details — type of event, date, city or venue, approximate guest count and budget range;</li>
        <li>anything you write in the message box.</li>
      </ul>
      <p>
        To protect the form from spam we also record a one-way, salted hash of your IP address (we cannot turn it
        back into the IP address) and use Cloudflare Turnstile, which checks that a real person is submitting.
        We do not use advertising or tracking cookies. We use cookieless, aggregated traffic metrics (Vercel Web
        Analytics) to understand overall site performance without tracking individual visitors across websites. The
        site stores your light/dark theme choice in your own browser only.
      </p>

      <h2>2. Why we use it</h2>
      <p>We use your data only to:</p>
      <ul>
        <li>reply to your enquiry by phone, WhatsApp or email;</li>
        <li>prepare a proposal or quote for your event; and</li>
        <li>if you book us, plan and deliver your event.</li>
      </ul>
      <p>We will never sell your data or use it for unrelated marketing without asking you first.</p>

      <h2>3. Your consent</h2>
      <p>
        We process your data on the basis of the consent you give by ticking the box on the enquiry form. You can
        withdraw consent at any time by emailing <a href={`mailto:${email}`}>{email}</a>. Withdrawing consent does
        not affect anything we did before, but we will stop processing your data and delete it (see section 6).
      </p>

      <h2>4. Who we share it with</h2>
      <p>We use a small number of trusted service providers (&ldquo;Data Processors&rdquo;) who handle data only on our instructions:</p>
      <ul>
        <li><strong>Vercel</strong> — hosts this website and provides cookieless Web Analytics;</li>
        <li><strong>Supabase</strong> — stores enquiries in a secure database;</li>
        <li><strong>Resend</strong> — delivers the enquiry notification email to our team;</li>
        <li><strong>Cloudflare</strong> — Turnstile spam protection.</li>
      </ul>
      <p>
        Some of these providers may store data on servers outside India. We only use providers with strong security
        practices, and we will follow any restrictions the Government of India notifies under the DPDP Act. If you
        book us, we share only the details a vendor needs (for example, guest count with a caterer), and only with
        your agreement. We may disclose data if required by law.
      </p>

      <h2>5. How we protect it</h2>
      <p>
        Enquiries are sent over an encrypted (HTTPS) connection and stored in a database that only our team can
        access, protected by passwords and two-factor authentication.
      </p>

      <h2>6. How long we keep it</h2>
      <p>
        If you do not book with us, we delete your enquiry within 24 months of our last contact. If you become a
        client, we keep the records needed for your event and for tax and accounting law for as long as that law
        requires, and then delete them.
      </p>

      <h2>7. Your rights</h2>
      <p>Under the DPDP Act you can ask us to:</p>
      <ul>
        <li>tell you what personal data we hold about you and how we use it;</li>
        <li>correct, complete or update it;</li>
        <li>erase it (unless the law requires us to keep it);</li>
        <li>withdraw your consent; and</li>
        <li>nominate someone to exercise these rights for you if you die or become unable to.</li>
      </ul>
      <p>
        Email <a href={`mailto:${email}`}>{email}</a> and we will respond within 30 days. Please do not give us
        false information or impersonate someone else.
      </p>

      <h2>8. Grievances</h2>
      <p>
        If you are unhappy with how we handle your data, contact our Grievance Officer:{' '}
        {/* TODO(owner): add the name of the person responsible */}
        <strong>Grievance Officer, {brand.name}</strong>, {address.display}, email{' '}
        <a href={`mailto:${email}`}>{email}</a>. If you are not satisfied with our response, you may complain to the
        Data Protection Board of India.
      </p>

      <h2>9. Children</h2>
      <p>
        This website is meant for adults planning events. If you are under 18, please ask a parent or guardian to
        contact us.
      </p>

      <h2>10. Changes</h2>
      <p>
        If we change this policy we will update the date at the top of this page. Significant changes will be
        highlighted on the website.
      </p>
    </PageLayout>
  )
}
