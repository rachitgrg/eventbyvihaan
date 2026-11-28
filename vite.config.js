import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const fromRoot = (path) => fileURLToPath(new URL(path, import.meta.url))
const LANDING = fromRoot('./index.html')

// Fonts used above the fold (hero title + body text). Their file names are
// hashed at build time, so the preload links are injected after bundling.
const CRITICAL_FONTS = [/cormorant-garamond-latin-300-normal.*\.woff2$/, /inter-latin-400-normal.*\.woff2$/]

function preloadCriticalFonts() {
  return {
    name: 'preload-critical-fonts',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(_html, { bundle, filename }) {
        // Only the landing page renders the hero text
        if (!bundle || resolve(filename) !== resolve(LANDING)) return []
        return Object.keys(bundle)
          .filter((file) => CRITICAL_FONTS.some((re) => re.test(file)))
          .map((file) => ({
            tag: 'link',
            attrs: { rel: 'preload', href: `/${file}`, as: 'font', type: 'font/woff2', crossorigin: '' },
            injectTo: 'head',
          }))
      },
    },
  }
}

// Published content fetched from Supabase by scripts/fetch-content.mjs replaces
// the matching src/content/*.json at build time (client and SSR builds alike).
function contentOverrides() {
  const re = /[\\/]src[\\/]content[\\/](site|services|gallery|testimonials)\.json$/
  return {
    name: 'content-overrides',
    apply: 'build',
    load(id) {
      const name = re.exec(id)?.[1]
      if (!name) return null
      const file = fromRoot(`./.content/${name}.json`)
      return existsSync(file) ? readFileSync(file, 'utf8') : null
    },
  }
}

// Rollup extracts the shared src/index.css into its own chunk (src-*.css), and
// Vite injects entry CSS (main-*.css / static-entry-*.css) before shared chunks
// in built HTML — reversing dev import order. Put the base stylesheet first so
// component rules override shared utilities in production just like in dev.
function orderBaseStylesheet() {
  return {
    name: 'order-base-stylesheet',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, { bundle }) {
        if (!bundle) return html
        const baseCss = Object.keys(bundle).find((file) => {
          const asset = bundle[file]
          return (
            asset.type === 'asset' &&
            file.endsWith('.css') &&
            (asset.names?.includes('src.css') || String(asset.source).includes('--section-y:'))
          )
        })
        if (!baseCss) return html

        const links = [...html.matchAll(/^[ \t]*<link rel="stylesheet"[^>]*>\r?\n?/gm)]
        const baseIdx = links.findIndex((m) => m[0].includes(`href="/${baseCss}"`))
        if (baseIdx <= 0) return html

        const first = links[0]
        const baseMatch = links[baseIdx]
        const baseTag = /\r?\n$/.test(baseMatch[0]) ? baseMatch[0] : `${baseMatch[0]}\n`
        return (
          html.slice(0, first.index) +
          baseTag +
          html.slice(first.index, baseMatch.index) +
          html.slice(baseMatch.index + baseMatch[0].length)
        )
      },
    },
  }
}

// `vite preview` serves the same security headers as production (vercel.json),
// so CSP problems show up locally before deploying.
const vercelHeaders = Object.fromEntries(
  JSON.parse(readFileSync(fromRoot('./vercel.json'), 'utf8'))
    .headers.find((h) => h.source === '/(.*)')
    .headers.filter((h) => h.key !== 'Strict-Transport-Security')
    // upgrade-insecure-requests would break http://localhost
    .map((h) => [h.key, h.value.replace('; upgrade-insecure-requests', '')]),
)

export default defineConfig({
  plugins: [react(), preloadCriticalFonts(), orderBaseStylesheet(), contentOverrides()],
  preview: { headers: vercelHeaders },
  build: {
    // Every browser we target supports <link rel=modulepreload>; skip the polyfill.
    modulePreload: { polyfill: false },
    rollupOptions: {
      input: {
        main: LANDING,
        privacy: fromRoot('./privacy/index.html'),
        terms: fromRoot('./terms/index.html'),
        notFound: fromRoot('./404.html'),
        admin: fromRoot('./admin/index.html'),
      },
    },
  },
})
