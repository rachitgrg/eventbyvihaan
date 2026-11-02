You are working on "Event By Vihaan" (D:\Event-by-Vihaan), a wedding-planning company website built with Vite + React 19, deployed on Vercel. Most visitors are on mobile phones. Priorities, in order: security, speed (no lag, minimal JS/media), mobile-first beauty that feels like a luxury Indian wedding brand, and SEO. Read docs/AUDIT.md first — it lists every known bug with file:line references; fix all of them.

Work in phases. After EACH phase: run `npm run build` and `npm run lint`, fix all errors, summarize what changed, and make a git commit on a feature branch (never commit to main/master directly). Stop and ask me before: rewriting git history, deleting media I might still need, or anything that needs an external account/key. Never hardcode secrets; never prefix server secrets with VITE_.

PHASE 1 — Fix bugs & clean up (no new features yet)
- Remove the blocking Loader (or make it a non-blocking ≤400ms CSS intro). Render all content immediately; fix the hero 2.6s CSS delay and the duplicate GSAP/CSS animation on .hero__content. Single <h1>.
- Navbar: fix the mobile menu being clipped by backdrop-filter on .navbar--scrolled (move the menu out of the filtered element or drop the filter on mobile); make brand + close icon visible when the menu is open; add body scroll lock, Escape to close, aria-expanded/aria-controls, focus handling.
- Theme: respect prefers-color-scheme, persist the choice in localStorage, prevent flash with a tiny inline script in index.html, replace emoji with an SVG icon.
- Remove GSAP entirely. Replace with one useReveal IntersectionObserver hook + CSS transitions; make all hover effects pure CSS, applied only under @media (hover:hover) and (pointer:fine). Respect prefers-reduced-motion everywhere.
- Services & Works: tap-to-play on touch devices (only one video playing at a time, pause when off-screen), change "Hover…" copy to device-appropriate text. Works carousel: CSS marquee over a 2× list, paused off-screen/on hover; on mobile a swipeable scroll-snap row. Services on mobile: 2-col grid or snap carousel, not 6 tall stacked cards.
- Replace animated blur orbs (FloatingElements, services/works orbs) with static radial gradients; no infinite animations on mobile. Remove backdrop-filter from the contact form on mobile.
- Delete dead code/files: App.css, src/assets/*, unused hero-video.mp4, unused refs/state, .parallax-img code, public/_redirects (we use Vercel). Fix the favicon 404. Replace README with real project docs.
- Fix horizontal overflow (100vw strip), add skip link, :focus-visible styles, labelled star ratings, descriptive alt text, 44px tap targets, safe-area insets.
- Move all business content (phones, email, address, socials, reviews, services, stats, gallery list) into src/content/*.json so it is editable in one place; mark placeholders with TODO comments for me to fill (real phone numbers, real testimonials, consistent founding year, brand name "Event By Vihaan" — confirm spelling with me).

PHASE 2 — Media & performance
- Create scripts/optimize-media.mjs (sharp) that outputs AVIF + WebP at 400/800/1200w; use <picture>/srcset with width/height on every image; lazy-load below the fold; hero poster eager + fetchpriority="high".
- Write scripts/encode-videos.md with exact ffmpeg commands: hero 720p (mobile) + 1080p (desktop), ≤15s loop, no audio, H.264 + faststart, targets ≤2.5MB/≤5MB; service/gallery clips 720p ≤2MB. Rename media to kebab-case without spaces. Hero video: preload="metadata", poster, skipped when Save-Data or reduced-motion.
- Replace hotlinked Unsplash images with local optimized images (placeholders I can swap).
- Self-host fonts via @fontsource (Cormorant Garamond 300/400/500/400-italic, Inter 400/500), preload the critical woff2.
- Add a .gitattributes / guidance for Git LFS or external media hosting, and tell me (don't do it) how to purge the 101.9MB jaimala-1.mp4 from history with git filter-repo so GitHub accepts the push.

PHASE 3 — SEO
- Prerender the landing page to static HTML at build time (Vite SSR build + react-dom/server renderToString in a scripts/prerender.mjs post-build step; client uses hydrateRoot). Verify view-source shows all text.
- index.html: keyword-focused title/description (wedding planner in Delhi), canonical, Open Graph + Twitter tags with a 1200x630 og image, theme-color, favicons (ico/svg/apple-touch), manifest.webmanifest.
- JSON-LD LocalBusiness (name, address, telephone, areaServed, sameAs, image, url). No AggregateRating from on-site reviews.
- public/robots.txt (Disallow: /admin, Sitemap link) and sitemap.xml. Proper heading hierarchy. Add "How we work" and FAQ sections with real indexable text.

PHASE 4 — Design polish (mobile-first, luxury Indian wedding feel)
- Sticky bottom action bar on phones: Call · WhatsApp (wa.me with prefilled message) · Enquire. Floating WhatsApp button on desktop.
- Fluid type scale with clamp(), consistent section rhythm, thin gold mandala/paisley SVG dividers, gold-foil gradient accent text, a subtle CSS-only marigold petal accent. Keep it elegant, not busy. Test at 360, 390, 768, 1280px.
- Contact form: add event date, city, guest count, budget range, consent checkbox linking to a new /privacy page (DPDP Act 2023 compliant, plain language) and a /terms page.

PHASE 5 — Backend & secure lead capture (Supabase)
- supabase/migrations/0001_init.sql: tables admin_users, inquiries (status enum new|contacted|quoted|booked|lost, notes, follow_up_at, ip_hash, etc.), lead_activity, testimonials, gallery_items, services, site_settings; storage bucket "media" (public read, admin write, MIME/size limits). Enable RLS on every table. anon has NO access to inquiries/lead_activity. Admin policies require auth.uid() in admin_users AND auth.jwt()->>'aal' = 'aal2'.
- api/inquiry.js (Vercel function): zod validation with max lengths, Indian phone regex, honeypot field, Cloudflare Turnstile server-side verification, rate limit by salted IP hash (e.g. max 5 per 10 min), insert using SUPABASE_SERVICE_ROLE_KEY, then send an HTML-escaped alert email via Resend to LEAD_ALERT_EMAIL (optional Telegram bot alert behind an env flag). Generic error messages to the client; no stack traces.
- Wire the Contact form to it with loading/success/error states and the Turnstile widget.
- .env.example listing every variable; confirm .env*.local is gitignored.

PHASE 6 — Admin dashboard (/admin)
- Separate Vite entry admin/index.html (multi-page build) so zero admin code is in the landing bundle; lazy-load inside. <meta name="robots" content="noindex">.
- Login: Supabase email+password, then mandatory TOTP MFA enrolment/challenge; no signup UI; idle logout after 30 min; sign-out button.
- Leads CRM: responsive (table on desktop, cards on mobile), filter by status/event type/date, search, detail drawer with status change, notes, follow-up date, activity history, one-tap Call/WhatsApp/Email; new-lead badge; CSV export with formula-injection escaping (prefix = + - @ with ').
- Content manager: CRUD for testimonials, gallery items, services (with uploads to the media bucket, client-side type/size checks), and site settings (phones, email, socials, address). "Publish" button calls api/publish.js, which verifies the admin's JWT + admin_users + aal2 server-side, then triggers VERCEL_DEPLOY_HOOK_URL. The prerender step reads published content from Supabase at build time, falling back to src/content/*.json.
- Never use dangerouslySetInnerHTML with user data.

PHASE 7 — Security hardening & verification
- vercel.json: rewrites for /admin → /admin/index.html (no catch-all that 200s every URL; add a real 404 page); headers: strict Content-Security-Policy (self, Supabase URL, challenges.cloudflare.com, media host; frame-ancestors 'none'; object-src 'none'; base-uri 'self'), Strict-Transport-Security, X-Content-Type-Options nosniff, Referrer-Policy strict-origin-when-cross-origin, Permissions-Policy (camera/mic/geolocation off), X-Robots-Tag noindex on /admin; long immutable cache for /assets/*.
- Add .github/dependabot.yml; run npm audit and fix.
- Verify and report results for: Lighthouse mobile (Perf ≥90, SEO 100, A11y ≥95, BP 100), landing JS < ~80KB gzipped, view-source contains content, form → DB row + email, spam/rate-limit rejections, anon curl to /rest/v1/inquiries returns nothing, admin requires MFA, Publish updates the site. List anything I must do manually (create Supabase/Resend/Turnstile accounts, add env vars in Vercel, create the admin user, Google Business Profile, Search Console, upgrade off Vercel Hobby since it disallows commercial use).
