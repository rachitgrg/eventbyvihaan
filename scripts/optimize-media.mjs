// Turns originals in media-src/img/** into responsive AVIF + WebP files in
// public/media/img/ and writes src/content/media.json (intrinsic sizes + widths)
// so <Picture> can emit srcset with width/height and no layout shift.
//
//   npm run media            # only re-encodes images whose source changed
//   npm run media -- --force # re-encode everything
import { mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const SRC = join(ROOT, 'media-src/img')
const OUT = join(ROOT, 'public/media/img')
const MANIFEST = join(ROOT, 'src/content/media.json')
const WIDTHS = [400, 800, 1200]
const FORMATS = {
  avif: (img) => img.avif({ quality: 50, effort: 6 }),
  webp: (img) => img.webp({ quality: 72, effort: 6 }),
}
const force = process.argv.includes('--force')

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) yield* walk(path)
    else if (/\.(jpe?g|png|webp|tiff?)$/i.test(entry.name)) yield path
  }
}

const mtime = (p) => stat(p).then((s) => s.mtimeMs, () => 0)

const manifest = JSON.parse(await readFile(MANIFEST, 'utf8').catch(() => '{}'))
let encoded = 0

for await (const file of walk(SRC)) {
  // media-src/img/services/Baraat Photo.PNG -> "services/baraat-photo"
  const key = relative(SRC, file)
    .replace(/\\/g, '/')
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9/]+/g, '-')
    .replace(/(^-|-$)/g, '')

  const { width, height } = await sharp(file).rotate().metadata()
  // Preset widths that fit, plus the native width when it falls between presets.
  const widths = WIDTHS.filter((w) => w <= width)
  if (width < WIDTHS.at(-1) && !widths.includes(width)) widths.push(width)

  const srcTime = await mtime(file)
  await mkdir(dirname(join(OUT, key)), { recursive: true })

  for (const w of widths) {
    for (const [ext, encode] of Object.entries(FORMATS)) {
      const out = join(OUT, `${key}-${w}.${ext}`)
      if (!force && (await mtime(out)) > srcTime) continue
      await encode(sharp(file).rotate().resize({ width: w, withoutEnlargement: true })).toFile(out)
      encoded++
    }
  }
  manifest[key] = { width, height, widths }
}

const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)))
await writeFile(MANIFEST, JSON.stringify(sorted, null, 2) + '\n')
console.log(`optimize-media: ${encoded} files written, ${Object.keys(sorted).length} images in manifest`)
