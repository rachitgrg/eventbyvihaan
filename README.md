# Event By Vihaan — website

> **Going live?** Follow `docs/SETUP.md` (accounts, env vars, admin user, verification).

Marketing site for **Event By Vihaan**, a luxury wedding planning company in Delhi.
Built with Vite + React 19, deployed on Vercel. Mobile-first, no animation libraries.

## Quick start

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # client build + SSR build + prerender → dist/ (static HTML)
npm run preview   # serve the production build
npm run lint      # oxlint
npm run brand-assets  # favicon.ico, apple-touch/PWA icons, og-image.jpg from favicon.svg + hero still
npm run media     # media-src/img/** → AVIF/WebP in public/media/img + src/content/media.json
```

Videos are encoded with ffmpeg — see `scripts/encode-videos.md`. Media layout,
Git LFS options and how to purge old large files from git history: `docs/MEDIA.md`.

Requires Node 20+.

## Where things live

| What | Where |
| --- | --- |
| Business details (phones, email, address, socials, stats) | `src/content/site.json` |
| Services cards | `src/content/services.json` |
| Portfolio / gallery | `src/content/gallery.json` |
| Testimonials | `src/content/testimonials.json` |
| Page sections | `src/components/*.jsx` (+ matching `.css`) |
| Design tokens (colours, type scale, spacing) | `src/index.css` |
| Optimized media served by the site | `public/media/` |
| Original full-size media (git-ignored, back it up!) | `media-src/` |

Every JSON file has a `_TODO` note listing placeholder values that must be replaced
with real data before launch. Testimonials with `"published": false` are shown only
in `npm run dev` (with a red "Sample" badge) and never in production builds.

## Conventions

- **Animation:** CSS only. Add `data-reveal` (and optionally `style={{ '--i': n }}` for
  stagger) to any element to fade it in on scroll — see `src/hooks/useReveal.js`.
  Hover effects live inside `@media (hover: hover) and (pointer: fine)`; everything
  respects `prefers-reduced-motion`.
- **Images:** use `<Picture name="services/baraat" sizes=… />` — never a bare `<img>`.
  Pass `priority` only for the above-the-fold hero.
- **Video:** use `MediaCard`. Videos have no `src` until first played, only one plays
  at a time, and they pause when scrolled off screen.
- **Theme:** light/dark follows the OS until the visitor picks one; the choice is stored
  in `localStorage` and applied by an inline script in `index.html` before paint.

## SEO

- `npm run build` prerenders the landing page (`src/entry-server.jsx` →
  `scripts/prerender.mjs`); the browser then hydrates it (`src/entry-client.jsx`),
  so components must not touch `window`/`document` during render.
- `scripts/prerender.mjs` also writes the canonical/Open Graph URLs, LocalBusiness
  JSON-LD, `sitemap.xml` and `robots.txt` from `site.url` in `src/content/site.json`.
- Title and description live in `index.html`.

## Admin dashboard (`/admin`)

Separate Vite entry (`admin/index.html` → `src/admin/`), `noindex`, lazy-loaded; none
of its code (or supabase-js) is in the landing-page bundle.

- Supabase email + password, then **mandatory TOTP** (enrol on first login). No sign-up UI.
  Idle sign-out after 30 minutes.
- **Leads:** table (desktop) / cards (phone), filters, search, detail drawer with status,
  notes, follow-up and automatic activity history, Call / WhatsApp / Email, CSV export
  (formula-injection safe), new-lead badge (polls every minute).
- **Content:** testimonials, services, gallery (uploads to the `media` bucket) and site
  settings. **Publish** calls `api/publish.js`, which re-checks the session, MFA and
  admin membership server-side and triggers the Vercel deploy hook.
- At build time `scripts/fetch-content.mjs` pulls published content from Supabase into
  `.content/`, which replaces the matching `src/content/*.json`. If Supabase is not
  configured, empty or unreachable, the JSON files in the repo are used.
- `npm run seed-sql` writes `supabase/seed.sql` from the JSON files so the admin starts
  with today's content.

## API (Vercel functions in `api/`)

- `POST /api/inquiry` — the only way leads get in (validation, honeypot, Turnstile,
  rate limit, service-role insert, email/Telegram alert).
- `POST /api/publish` — rebuild trigger for admins.

`npm test` runs the unit and handler tests (`tests/`). Run the functions locally with
`vercel dev` after copying `.env.example` to `.env.local`.

## Security

- Strict CSP and security headers in `vercel.json` (also applied by `npm run preview`).
  The one inline script (theme, no-flash) is allowed by hash; `scripts/check-csp.mjs`
  fails the build if an inline script changes without updating the hash.
- Secrets live only in Vercel env vars / `.env.local`; only `VITE_*` values reach the browser.
- Dependabot (`.github/dependabot.yml`) and CI (`.github/workflows/ci.yml`: lint, test,
  build, `npm audit`).
