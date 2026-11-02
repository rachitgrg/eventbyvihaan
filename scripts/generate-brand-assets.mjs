// Generates icons and the social share image into public/. Re-run after
// changing public/favicon.svg, media-src/img/hero.jpg or the brand name.
//   npm run brand-assets
import { readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const PUBLIC = join(ROOT, 'public')
const site = JSON.parse(await readFile(join(ROOT, 'src/content/site.json'), 'utf8'))
const svg = await readFile(join(PUBLIC, 'favicon.svg'))

const png = (size) => sharp(svg, { density: 72 * (size / 64) * 2 }).resize(size, size).png().toBuffer()

// Square icons
await writeFile(join(PUBLIC, 'apple-touch-icon.png'), await png(180))
await writeFile(join(PUBLIC, 'icon-192.png'), await png(192))
await writeFile(join(PUBLIC, 'icon-512.png'), await png(512))

// favicon.ico with embedded PNGs (supported by every browser since IE Vista era)
const icoSizes = [16, 32, 48]
const images = await Promise.all(icoSizes.map(png))
const header = Buffer.alloc(6 + 16 * images.length)
header.writeUInt16LE(0, 0)
header.writeUInt16LE(1, 2)
header.writeUInt16LE(images.length, 4)
let offset = header.length
images.forEach((img, i) => {
  const e = 6 + 16 * i
  header.writeUInt8(icoSizes[i], e)
  header.writeUInt8(icoSizes[i], e + 1)
  header.writeUInt16LE(1, e + 4) // colour planes
  header.writeUInt16LE(32, e + 6) // bits per pixel
  header.writeUInt32LE(img.length, e + 8)
  header.writeUInt32LE(offset, e + 12)
  offset += img.length
})
await writeFile(join(PUBLIC, 'favicon.ico'), Buffer.concat([header, ...images]))

// 1200×630 Open Graph / Twitter image
const escape = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const overlay = Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0d0b09" stop-opacity="0.35"/>
      <stop offset="1" stop-color="#0d0b09" stop-opacity="0.85"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#g)"/>
  <rect x="28" y="28" width="1144" height="574" fill="none" stroke="#c9a96e" stroke-opacity="0.6"/>
  <text x="600" y="330" text-anchor="middle" font-family="Cormorant Garamond, Georgia, serif" font-size="86" fill="#ffffff">${escape(site.brand.name)}</text>
  <line x1="560" y1="370" x2="640" y2="370" stroke="#c9a96e" stroke-width="2"/>
  <text x="600" y="430" text-anchor="middle" font-family="Inter, Segoe UI, Arial, sans-serif" font-size="30" letter-spacing="6" fill="#dfc89e">LUXURY WEDDING PLANNER · ${escape(site.address.locality.toUpperCase())}</text>
</svg>`)
await sharp(join(ROOT, 'media-src/img/hero.jpg'))
  .resize(1200, 630, { fit: 'cover', position: 'attention' })
  .composite([{ input: overlay }])
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile(join(PUBLIC, 'og-image.jpg'))

console.log('brand assets: favicon.ico, apple-touch-icon.png, icon-192/512.png, og-image.jpg')
