// Single source for all business content. Edit the JSON files next to this one.
import site from './site.json'
import services from './services.json'
import gallery from './gallery.json'
import testimonials from './testimonials.json'
import process from './process.json'
import faq from './faq.json'

export { site, services, gallery, process, faq }

// Unpublished (sample) testimonials are visible in local dev only.
export const reviews = testimonials.items.filter((t) => t.published || import.meta.env.DEV)

export const whatsappLink = (message = site.contact.whatsappMessage) =>
  `https://wa.me/${String(site.contact.whatsapp || '').replace(/\D/g, '')}?text=${encodeURIComponent(message)}`
