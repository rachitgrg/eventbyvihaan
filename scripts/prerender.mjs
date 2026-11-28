// Post-build step: renders the landing page to static HTML and writes the
// URL-dependent SEO files. Run after `vite build` and the SSR build:
//   vite build && vite build --ssr src/entry-server.jsx --outDir dist-ssr && node scripts/prerender.mjs
import { readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const DIST = join(ROOT, 'dist')
const SSR_DIR = join(ROOT, 'dist-ssr')

const { render, renderPage, site } = await import(pathToFileURL(join(SSR_DIR, 'entry-server.js')).href)

const origin = site.url.replace(/\/+$/, '')
const abs = (path) => origin + path

// HTML-attribute escaping for values that end up in meta tags.
const attr = (s) => String(s).replace(/[&"<>]/g, (c) => ({ '&': '&amp;', '"': '&quot;', '<': '&lt;', '>': '&gt;' })[c])
// JSON inside <script>: escape "<" so "</script>" in content can never break out.
const jsonForScript = (data) => JSON.stringify(data).replace(/</g, '\\u003c')

function localBusiness() {
  const { address, contact, socials, brand } = site
  const data = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': `${origin}/#business`,
    name: brand.name,
    description: 'Luxury wedding planner and event décor company in Saharanpur, serving Delhi NCR and planning weddings across India.',
    url: `${origin}/`,
    image: [abs('/og-image.jpg'), abs('/media/img/hero-1200.webp')],
    logo: abs('/icon-512.png'),
    telephone: contact.phones[0]?.tel,
    email: contact.email,
    priceRange: '₹₹₹',
    address: {
      '@type': 'PostalAddress',
      ...(address.street && { streetAddress: address.street }),
      addressLocality: address.locality,
      addressRegion: address.region,
      ...(address.postalCode && { postalCode: address.postalCode }),
      addressCountry: address.country,
    },
    areaServed: (site.areaServed ?? []).map((name) => ({ '@type': 'City', name })),
    sameAs: Object.values(socials)
      .flatMap((v) => (Array.isArray(v) ? v.map((item) => item?.url) : [v]))
      .filter(Boolean),
    ...(site.foundingYear && { foundingDate: String(site.foundingYear) }),
  }
  if (!data.sameAs.length) delete data.sameAs
  return data
}

const seoHead = [
  `<link rel="canonical" href="${attr(origin)}/" />`,
  `<meta property="og:url" content="${attr(origin)}/" />`,
  `<meta property="og:image" content="${attr(abs('/og-image.jpg'))}" />`,
  `<meta name="twitter:image" content="${attr(abs('/og-image.jpg'))}" />`,
  `<script type="application/ld+json">${jsonForScript(localBusiness())}</script>`,
].join('\n    ')

// 1. Landing page
const indexPath = join(DIST, 'index.html')
let html = await readFile(indexPath, 'utf8')
if (!html.includes('<!--app-html-->')) throw new Error('prerender: <!--app-html--> marker missing from dist/index.html')
html = html.replace('<!--app-html-->', render()).replace('<!--seo-head-->', seoHead)
await writeFile(indexPath, html)

// 2. Static pages: rendered HTML + CSS only (the module script is dropped)
const STATIC_PAGES = [
  { key: 'privacy', file: 'privacy/index.html', path: '/privacy', index: true },
  { key: 'terms', file: 'terms/index.html', path: '/terms', index: true },
  { key: '404', file: '404.html', path: null, index: false },
]
for (const page of STATIC_PAGES) {
  const file = join(DIST, page.file)
  let pageHtml = await readFile(file, 'utf8')
  const head = page.path ? `<link rel="canonical" href="${attr(abs(page.path))}" />` : ''
  pageHtml = pageHtml
    .replace('<!--app-html-->', renderPage(page.key))
    .replace('<!--seo-head-->', head)
    .replace(/<script type="module"[^>]*><\/script>\s*/g, '')
    .replace(/<link rel="modulepreload"[^>]*>\s*/g, '')
  await writeFile(file, pageHtml)
}

// 3. Crawl files
const pages = ['/', ...STATIC_PAGES.filter((p) => p.index).map((p) => p.path)]
const today = new Date().toISOString().slice(0, 10)
await writeFile(
  join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `  <url><loc>${abs(p)}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`,
)
await writeFile(
  join(DIST, 'robots.txt'),
  `User-agent: *
Allow: /
Disallow: /admin
Disallow: /api/

Sitemap: ${abs('/sitemap.xml')}
`,
)

await rm(SSR_DIR, { recursive: true, force: true })
console.log(`prerender: ${pages.length} page(s), sitemap.xml, robots.txt → ${origin}`)
