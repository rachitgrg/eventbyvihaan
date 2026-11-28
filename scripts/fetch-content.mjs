// Pre-build step: pulls PUBLISHED content from Supabase (anon key, so RLS
// applies) into .content/*.json. vite.config.js swaps those in for the matching
// src/content/*.json files. Anything missing/empty in Supabase — or Supabase
// being unreachable — falls back to the JSON files in the repo.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { safeHttpsUrl, safeMediaRef } from '../src/lib/safe-url.js'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, '.content')
const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '')
const key = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY

await rm(OUT, { recursive: true, force: true })

if (!url || !key) {
  console.log('fetch-content: Supabase not configured — using src/content/*.json')
  process.exit(0)
}

async function rows(table, query) {
  const r = await fetch(`${url}/rest/v1/${table}?${query}`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
    signal: AbortSignal.timeout(15000),
  })
  if (!r.ok) throw new Error(`${table}: HTTP ${r.status}`)
  return r.json()
}

const PUBLISHED = 'select=*&published=eq.true&order=sort_order.asc,created_at.asc'
const written = []
const write = async (name, data) => {
  await mkdir(OUT, { recursive: true })
  await writeFile(join(OUT, `${name}.json`), JSON.stringify(data, null, 2))
  written.push(name)
}

try {
  const [settings, services, gallery, testimonials] = await Promise.all([
    rows('site_settings', 'select=value&key=eq.site'),
    rows('services', PUBLISHED),
    rows('gallery_items', PUBLISHED),
    rows('testimonials', PUBLISHED),
  ])

  if (settings[0]?.value) {
    const local = JSON.parse(await readFile(join(ROOT, 'src/content/site.json'), 'utf8'))
    const remote = settings[0].value
    const site = { ...local, ...remote, contact: { ...local.contact, ...remote.contact }, address: { ...local.address, ...remote.address } }
    const sanitizeSocial = (v) =>
      Array.isArray(v)
        ? v.map((item) => ({ handle: String(item?.handle || ''), url: safeHttpsUrl(item?.url) })).filter((item) => item.url)
        : safeHttpsUrl(v)
    const mergedSocials = { ...local.socials }
    for (const [k, v] of Object.entries(remote.socials ?? {})) {
      const clean = sanitizeSocial(v)
      if (Array.isArray(clean) ? clean.length : clean) mergedSocials[k] = clean
    }
    site.socials = Object.fromEntries(Object.entries(mergedSocials).map(([k, v]) => [k, sanitizeSocial(v)]))
    site.url = safeHttpsUrl(site.url) || local.url
    delete site._TODO
    await write('site', site)
  }

  const media = (r) => ({ image: safeMediaRef(r.image_url), video: safeMediaRef(r.video_url) })
  const svc = services
    .map((r) => ({ id: r.slug, title: r.title, subtitle: r.subtitle ?? '', description: r.description ?? '', alt: r.alt, ...media(r) }))
    .filter((s) => s.image)
  if (svc.length) await write('services', svc)

  const gal = gallery.map((r) => ({ id: r.slug, alt: r.alt, ...media(r) })).filter((g) => g.image)
  if (gal.length) await write('gallery', gal)

  if (testimonials.length) {
    await write('testimonials', {
      items: testimonials.map((t) => ({
        id: t.id,
        published: true,
        rating: t.rating,
        name: t.name,
        event: t.event ?? '',
        text: t.text,
        instagramUrl: safeHttpsUrl(t.instagram_url),
      })),
    })
  }

  console.log(`fetch-content: from Supabase → ${written.join(', ') || 'nothing published yet'}; the rest from src/content`)
} catch (err) {
  // A Supabase outage must not take the website down: build with the repo content.
  await rm(OUT, { recursive: true, force: true })
  console.warn(`fetch-content: WARNING could not read Supabase (${err.message}) — building with src/content/*.json`)
}
