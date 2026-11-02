# Event By Vihaan — website

Marketing site for **Event By Vihaan**, a luxury wedding planning company in Delhi.
Built with Vite + React 19, deployed on Vercel. Mobile-first, no animation libraries.

## Quick start

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build into dist/
npm run preview   # serve the production build
npm run lint      # oxlint
```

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
| Static files (media, favicon) | `public/` |

Every JSON file has a `_TODO` note listing placeholder values that must be replaced
with real data before launch. Testimonials with `"published": false` are shown only
in `npm run dev` (with a red "Sample" badge) and never in production builds.

## Conventions

- **Animation:** CSS only. Add `data-reveal` (and optionally `style={{ '--i': n }}` for
  stagger) to any element to fade it in on scroll — see `src/hooks/useReveal.js`.
  Hover effects live inside `@media (hover: hover) and (pointer: fine)`; everything
  respects `prefers-reduced-motion`.
- **Video:** use `MediaCard`. Videos have no `src` until first played, only one plays
  at a time, and they pause when scrolled off screen.
- **Theme:** light/dark follows the OS until the visitor picks one; the choice is stored
  in `localStorage` and applied by an inline script in `index.html` before paint.
