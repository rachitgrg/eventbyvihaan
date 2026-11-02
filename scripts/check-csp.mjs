// Post-build guard: every inline <script> in dist/**/*.html must be allowed by a
// sha256 hash in vercel.json's Content-Security-Policy, otherwise the browser
// would silently block it in production (e.g. the theme script → flash of wrong theme).
//   node scripts/check-csp.mjs          check (runs at the end of npm run build)
//   node scripts/check-csp.mjs --print  print the hashes to paste into vercel.json
import { createHash } from 'node:crypto'
import { readdir, readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const DIST = join(ROOT, 'dist')

async function* htmlFiles(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name)
    if (e.isDirectory()) yield* htmlFiles(p)
    else if (e.name.endsWith('.html')) yield p
  }
}

const hashes = new Map()
for await (const file of htmlFiles(DIST)) {
  const html = await readFile(file, 'utf8')
  // Inline, executable scripts only (no src, not JSON-LD)
  for (const [, attrs, body] of html.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/g)) {
    if (/\bsrc=/.test(attrs ?? '') || /type="application\/(ld\+)?json"/.test(attrs ?? '')) continue
    const h = `'sha256-${createHash('sha256').update(body, 'utf8').digest('base64')}'`
    hashes.set(h, [...(hashes.get(h) ?? []), file.slice(DIST.length + 1)])
  }
}

if (process.argv.includes('--print')) {
  console.log([...hashes.keys()].join(' '))
  process.exit(0)
}

const vercel = JSON.parse(await readFile(join(ROOT, 'vercel.json'), 'utf8'))
const csp = vercel.headers
  .flatMap((h) => h.headers)
  .find((h) => h.key.toLowerCase() === 'content-security-policy')?.value
if (!csp) throw new Error('check-csp: no Content-Security-Policy in vercel.json')

const missing = [...hashes].filter(([h]) => !csp.includes(h))
if (missing.length) {
  for (const [h, files] of missing) console.error(`check-csp: ${h} (in ${files.join(', ')}) is not in vercel.json script-src`)
  console.error('Run `node scripts/check-csp.mjs --print` and update script-src in vercel.json.')
  process.exit(1)
}
console.log(`check-csp: ${hashes.size} inline script hash(es) allowed by CSP`)
