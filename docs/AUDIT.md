# Event By Vihaan — Website Audit & Plan

## Context
Event By Vihaan is a wedding-organizing company. Today the site is a Vite + React 19 + GSAP single page: Loader → Navbar → Hero → About → Services → Works → Reviews → Contact → Footer. It is deployed on Vercel. The goals are a mobile-first, very fast, SEO-strong and visually rich site, plus a private admin dashboard where the client sees and manages leads.

Choices already made:
- **Backend:** Supabase (Postgres, Auth with MFA, row-level security (RLS), Storage).
- **Framework:** keep React + Vite and prerender the landing page to static HTML.
- **Admin v1:** Leads CRM, instant lead alerts, and a content manager.


---

## 1. Bugs & issues found (by severity)

### Critical (losing business or failing the goals)
1. **Contact form sends nothing.** `handleSubmit` only flips `submitted` (`src/components/Contact.jsx:18`), so every lead is lost while the user sees "✓ Inquiry Sent!".
2. **Hero text appears about 5.4 s after page open.** The loader blocks rendering for a fixed 2.8 s (`Loader.jsx:11`, `App.jsx:126`). Hero then mounts with a CSS animation that has a 2.6 s delay (`Hero.css:81`), and a GSAP tween fights the same element (`Hero.jsx:15-23`). Corners wait 2.8 s more, the scroll cue 3.4 s.
3. **The hero video is 21.6 MB with `preload="auto"` and no poster** (`Hero.jsx:39`). On 4G this alone ruins first paint (LCP) and costs users data. The file is named `ambani-video.mp4`, so it is probably not the company's own footage, which is a copyright and trust risk.
4. **Search engines see an empty page.** The HTML is only `<div id="root">`, and content appears after JS plus the 2.8 s loader. There are no OG tags, no structured data, no robots.txt or sitemap, and the favicon `/vite.svg` returns 404 (that file is in `src/assets`, not `public`).
5. **Service thumbnails are 600 KB–1.3 MB PNGs (about 6 MB total)** (`public/photos/Our Services/*.png`). Service videos are up to 15.8 MB each.
6. **Git repo is 428 MB.** The first commit contains `jaimala-1.mp4` at 101.9 MB, over GitHub's 100 MB limit, so pushing to GitHub will be rejected.
7. **No security headers at all** (`vercel.json`): no CSP, HSTS, X-Content-Type-Options, Referrer-Policy, frame-ancestors or Permissions-Policy.

### High (broken on mobile)
8. **The mobile menu breaks after scrolling.** `.navbar--scrolled` applies `backdrop-filter` (`Navbar.css:13`), which makes the navbar the containing block for the `position:fixed; inset:0` menu, so the menu gets clipped to the navbar strip.
9. **The mobile menu close button is invisible at the top of the page.** The brand text and hamburger lines are `#fff` (`Navbar.css:32,91`) on the cream `--color-bg` menu background.
10. The menu has no body scroll lock, no Escape-to-close, and no `aria-expanded` / `aria-controls`.
11. **Services and Works only work on hover** (`onMouseEnter`), so phone users can never play the videos. The copy even says "Hover to see the magic".
12. **On mobile, Services is a single column of 420 px-tall cards**, about 2,600 px of scrolling for 6 cards.
13. **The Works carousel runs forever.** Its `requestAnimationFrame` loop keeps going off-screen, reads `scrollWidth` every frame, renders the list 3× (18 cards, 18 `<video>` tags), can't be swiped, and ignores `prefers-reduced-motion`.
14. **Several effects burn GPU continuously:** six animated `filter: blur(80–90px)` orbs (FloatingElements, Services, Works), plus `backdrop-filter: blur(20px)` on the contact form. This drains battery and causes jank on mid-range Android.

### Medium (code quality / correctness)
15. `Services.jsx:139-156` creates a GSAP ScrollTrigger per card outside any `gsap.context`, so it is never cleaned up and leaks or duplicates under StrictMode. It also has an unused `ScrollTrigger` import and an unused `titleRef`.
16. Dead code:
    - `videoLoaded` state in Hero is unused.
    - `.parallax-img` tween targets nothing.
    - `.text-slide-right` is never animated.
    - `.fade-in` class is undefined.
    - `App.css` is unused.
    - `src/assets/*` is unused.
    - `public/videos/Hero Section/hero-video.mp4` is unused.
    - `README.md` is Vite boilerplate.
17. The loader's CSS fade ends at 3.0 s but JS unmounts it at 2.8 s, and there are two `<h1>` elements (loader + hero).
18. The theme toggle is not saved, ignores the system dark mode, and uses an emoji icon.
19. There are two hosting configs (Netlify `public/_redirects` + `vercel.json`). The catch-all rewrite returns 200 for every URL, which search engines treat as soft 404s.
20. About and Contact hotlink Unsplash images with no width/height, causing layout shift (CLS) and depending on a third-party server.
21. Media filenames contain spaces ("WhatsApp Video 2026-10-11 at …"). Image alt text is generic ("Glimpse of Magic" ×18).
22. Accessibility gaps: no skip link, no `:focus-visible` styles, the star ratings have no label, and the hero "Scroll" text has low contrast.

### Content / legal (the client must supply real data)
23. Facts contradict each other: "EST. 2024" vs "8+ Years of Excellence", and the brand appears as both "Events By Vihaan" and "Event By Vihaan".
24. Placeholder data: phone numbers `98765 43210/11`, and social and Privacy/Terms links pointing to `#`.
25. The testimonials look made up. Fake reviews are a legal risk and against Google's guidelines, so they must be real (with consent).
26. The form collects personal data without a privacy policy or consent notice, which India's DPDP Act 2023 requires.
27. The **Vercel Hobby plan forbids commercial use**, so this site needs Vercel Pro or another host such as Cloudflare Pages.

---

## 2. Landing page improvements

**Performance (target: Lighthouse mobile ≥ 90, LCP < 2.5 s on 4G)**
- **Loader:** delete the blocking loader, or replace it with a CSS-only intro of at most 400 ms that never blocks rendering.
- **Hero media:**
  - Show a poster image (AVIF/WebP, around 80–150 KB) as the LCP element.
  - Re-encode the hero video to 720p for mobile and 1080p for desktop, 10–15 s loops, no audio track, `preload="metadata"`, under 2.5 MB / 5 MB.
  - Skip the video entirely when `prefers-reduced-motion` or `navigator.connection.saveData` is set.
- **Media pipeline:** a script `scripts/optimize-media.mjs` uses `sharp` to produce AVIF/WebP at 400/800/1200 w for `srcset`. Use ffmpeg for video, with commands documented. Rename files to kebab-case.
- **Fonts:** self-host fonts (`@fontsource`). Use only the needed weights (Cormorant 300/400/500 + 400 italic; Inter 400/500), preload the two critical files, and use `font-display: swap`.
- **Drop GSAP** (about 100 KB of JS). Replace it with one `IntersectionObserver` reveal hook plus CSS transitions, and make the hover effects pure CSS.
- **Works carousel:** a CSS `@keyframes` marquee over a 2× list. Pause it when off-screen (IntersectionObserver) and on hover. On mobile, make it a swipeable `scroll-snap` row with tap-to-play, one video at a time.
- **Background effects:** replace the blurred animated orbs with static radial gradients. No infinite animations on mobile.
- **Caching:** long-lived `Cache-Control` for `/assets/*` (immutable) and for media.

**Mobile-first UX & look (luxury Indian wedding feel)**
- **Sticky bottom bar on phones:** Call · WhatsApp (`wa.me` link) · Enquire. This is the highest-converting change for this audience.
- **Services:** a 2-column grid or horizontal snap carousel on mobile, tap to play, with a short description per service.
- **New sections:** "How we work" (4-step timeline), FAQ (budget, lead time, travel/destination weddings), and a real Instagram link.
- **Ornament & accent:** thin gold mandala/paisley SVG dividers, a gold-foil gradient on key words, and a light CSS marigold-petal accent (no JS).
- **Layout details:** a fluid type scale with `clamp()`, safe-area insets, tap targets ≥ 44 px, and visible focus styles.
- **Dark mode:** follow the system setting by default, with the user's choice saved and no flash on load.
- **Contact form extras:** add event date, city, guest count, budget range and a consent checkbox. These fields feed the CRM.

**SEO**
- **Prerender:** render the landing page to static HTML at build time with `react-dom/server` and the Vite SSR build, then hydrate with `hydrateRoot`.
- **Head tags:** in `index.html`, add keyword-focused title and meta (e.g. "Wedding Planner in Delhi | Event By Vihaan"), canonical, Open Graph and Twitter cards with a 1200×630 image, theme-color, real favicons, apple-touch-icon and `manifest.webmanifest`.
- **Structured data:** JSON-LD `LocalBusiness` with name, address, phone, areaServed, sameAs and image. Do **not** add AggregateRating from on-site reviews.
- **Crawl files:** `robots.txt` (disallow `/admin`) and `sitemap.xml`.
- **Page structure:** one `<h1>`, a proper heading order, and descriptive alt text everywhere.
- **Later (phase 2):** prerendered service pages (`/services/haldi` …) and city pages for long-tail searches.
- **Off-site (the client does this):** set up a Google Business Profile, submit to Search Console and Bing Webmaster, and collect real Google reviews.

---

## 3. Admin dashboard design

- **Separate entry point** `admin/index.html` (Vite multi-page). No admin code ships in the landing bundle. It is `noindex`, disallowed in robots.txt, and not linked from the site.
- **Auth:**
  - Supabase email + password with **TOTP MFA required**. Public signups are disabled and the admin user is created manually.
  - RLS policies require `auth.jwt()->>'aal' = 'aal2'` and membership in `admin_users`.
  - Idle sign-out after 30 minutes.
- **Schema** (`supabase/migrations/0001_init.sql`):
  - `admin_users(user_id)`
  - `inquiries`: name, phone, email, event_type, event_date, city, guests, budget, message, status enum (`new|contacted|quoted|booked|lost`), notes, follow_up_at, source, ip_hash, created_at
  - `lead_activity`: history of status changes and notes
  - `testimonials`, `gallery_items`, `services`, `site_settings`
  - Storage bucket `media`: public read, admin-only write, MIME type and size limits
  - RLS: **anon has zero access to `inquiries`**. Content tables are public `select` on published rows, and only admins can write.
- **`api/inquiry.js`** (Vercel function), the only way leads get in:
  1. Validate the input with zod (lengths, email, Indian phone format).
  2. Reject submissions that fill the honeypot field.
  3. Verify the **Cloudflare Turnstile** token on the server.
  4. Rate-limit by salted IP hash (count of recent rows).
  5. Insert with the service-role key, which exists server-side only.
  6. Send an alert email via **Resend** with all values HTML-escaped. Optionally send a Telegram bot alert too.
- **`api/publish.js`:** checks the caller's admin JWT, then calls the Vercel Deploy Hook. The content manager edits Supabase, and "Publish" rebuilds the static site, so the landing page stays fully static and fast. The build reads content from Supabase and falls back to `src/content/*.json`.
- **Leads CRM UI** (mobile-friendly):
  - Desktop shows a table; mobile shows cards.
  - Filter by status, type and date; search.
  - A detail drawer with status, notes, follow-up date and Call / WhatsApp / Email buttons.
  - CSV export, guarded against spreadsheet formula injection.
  - A "new leads" badge.
- **Content manager:** create, edit and delete testimonials, gallery items and services (with media upload), and edit site settings (phones, email, socials, address), plus a Publish button.
- **Security headers** in `vercel.json`:
  - A strict CSP: `self` plus the Supabase URL, `challenges.cloudflare.com` and the media host; `frame-ancestors 'none'`.
  - HSTS, nosniff, `Referrer-Policy: strict-origin-when-cross-origin` and Permissions-Policy.
  - `X-Robots-Tag: noindex` on `/admin`.
  - Also enable Dependabot or `npm audit` in CI.
- **Environment variables:**
  - Public (`VITE_`): Supabase URL and anon key, Turnstile site key.
  - Server-only: service-role key, Turnstile secret, Resend key, alert email, deploy hook URL, IP-hash salt.
  - Commit a `.env.example`; real values live in `.env.local` and Vercel settings only.

---

## 4. Verification
- `npm run build && npm run preview`. Viewing the page source must show the full landing content (prerendered).
- Lighthouse (mobile) targets: Performance ≥ 90, SEO 100, Accessibility ≥ 95, Best Practices 100. JS for the landing page should be under about 80 KB gzipped.
- Test on a real phone or a 375 px viewport:
  - The menu works after scrolling and the close button is visible.
  - Tap-to-play works and the sticky CTA bar shows.
  - There is no horizontal scroll.
- Contact form:
  - A real submission creates a row in Supabase and an email arrives.
  - The honeypot, a bad Turnstile token, and the 6th rapid submission are all rejected.
- RLS: `curl` with the anon key against `/rest/v1/inquiries` must return nothing or 401.
- Admin:
  - Login requires MFA, and `/admin` is noindex.
  - Editing a testimonial and clicking Publish updates the live page after the rebuild.
- securityheaders.com grade A. Google Rich Results Test validates the LocalBusiness data.

---

