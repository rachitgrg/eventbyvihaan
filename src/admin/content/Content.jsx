import { useState } from 'react'
import CollectionEditor from './CollectionEditor'
import SettingsEditor from './SettingsEditor'

const slug = { name: 'slug', label: 'Slug (lowercase-with-dashes)', type: 'text', required: true, maxLength: 60, pattern: '[a-z0-9-]+' }
const order = { name: 'sort_order', label: 'Order', type: 'number', min: 0, max: 999 }
const published = { name: 'published', label: 'Published', type: 'checkbox' }

const COLLECTIONS = {
  testimonials: {
    label: 'Testimonials',
    table: 'testimonials',
    title: (r) => r.name,
    subtitle: (r) => r.event,
    fields: [
      { name: 'name', label: 'Client name', type: 'text', required: true, maxLength: 100 },
      { name: 'event', label: 'Event (e.g. Wedding · Udaipur)', type: 'text', maxLength: 120 },
      { name: 'text', label: 'Testimonial', type: 'textarea', required: true, maxLength: 1200 },
      { name: 'rating', label: 'Rating (1–5)', type: 'number', min: 1, max: 5, required: true },
      { name: 'instagram_url', label: 'Instagram Reel URL (optional video review)', type: 'url', maxLength: 500 },
      { name: 'consent_note', label: 'Consent record (where/when the client agreed to publication)', type: 'text', maxLength: 500 },
      published,
      order,
    ],
    defaults: { rating: 5, published: false, sort_order: 0 },
  },
  services: {
    label: 'Services',
    table: 'services',
    title: (r) => r.title,
    subtitle: (r) => r.subtitle,
    image: (r) => r.image_url,
    fields: [
      slug,
      { name: 'title', label: 'Title', type: 'text', required: true, maxLength: 60 },
      { name: 'subtitle', label: 'Subtitle', type: 'text', maxLength: 80 },
      { name: 'description', label: 'Short description', type: 'textarea', maxLength: 300 },
      { name: 'image_url', label: 'Poster image', type: 'media', kind: 'image', required: true },
      { name: 'alt', label: 'Image description (for blind visitors and Google)', type: 'text', required: true, maxLength: 200 },
      { name: 'video_url', label: 'Video (MP4)', type: 'media', kind: 'video' },
      published,
      order,
    ],
    defaults: { published: true, sort_order: 0 },
  },
  gallery: {
    label: 'Gallery',
    table: 'gallery_items',
    title: (r) => r.alt,
    subtitle: (r) => r.slug,
    image: (r) => r.image_url,
    fields: [
      slug,
      { name: 'image_url', label: 'Poster image', type: 'media', kind: 'image', required: true },
      { name: 'alt', label: 'Image description', type: 'text', required: true, maxLength: 200 },
      { name: 'video_url', label: 'Video (MP4)', type: 'media', kind: 'video' },
      published,
      order,
    ],
    defaults: { published: true, sort_order: 0 },
  },
}

export default function Content() {
  const [tab, setTab] = useState('testimonials')

  return (
    <section aria-labelledby="content-title">
      <div className="adm-toolbar">
        <h1 id="content-title">Content</h1>
        <p className="adm-muted">Changes are saved immediately but appear on the website after you press Publish.</p>
      </div>
      <nav className="adm-subtabs" aria-label="Content type">
        {[...Object.entries(COLLECTIONS).map(([k, c]) => [k, c.label]), ['settings', 'Site settings']].map(([key, label]) => (
          <button key={key} className={tab === key ? 'is-active' : ''} onClick={() => setTab(key)}>
            {label}
          </button>
        ))}
      </nav>
      {tab === 'settings' ? <SettingsEditor /> : <CollectionEditor key={tab} config={COLLECTIONS[tab]} />}
    </section>
  )
}
