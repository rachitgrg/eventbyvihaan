# Going live — setup & verification checklist

Everything here needs your accounts or decisions, so it was **not** done automatically.
Work top to bottom; each step says how to check it worked.

---

## 0. Before anything else

- [ ] **Hosting plan.** Vercel's Hobby plan forbids commercial use. Upgrade the project to
      **Vercel Pro** (or move to Cloudflare Pages / Netlify Pro).
- [ ] **Purge the 101.9 MB file from git history** so GitHub accepts the push —
      follow `docs/MEDIA.md` → "Purging the 101.9 MB file". Back up `media-src/` first.
- [ ] **Fill the TODOs** in `src/content/*.json` (`_TODO` keys), `src/pages/Privacy.jsx`
      (Grievance Officer name) and confirm the FAQ/process copy. Search: `grep -rn TODO src`.
- [ ] **Real testimonials only**, with the client's written OK. Until then the section is
      hidden in production automatically.
- [ ] Set `url` in `src/content/site.json` to the real domain (canonical, sitemap, OG).
- [ ] Have a lawyer glance at `/privacy` and `/terms`.

## 1. Supabase (database, auth, storage)

1. Create a project at <https://supabase.com> (region: **Mumbai `ap-south-1`** keeps data in India).
2. **SQL Editor →** paste and run `supabase/migrations/0001_init.sql`, then `supabase/seed.sql`
   (regenerate it any time with `npm run seed-sql`).
3. **Authentication → Sign In / Providers → Email:** keep email/password on and
   **turn OFF "Allow new users to sign up"**.
4. **Authentication → Multi-Factor:** make sure **TOTP** is enabled.
5. **Authentication → URL Configuration:** Site URL = `https://www.yourdomain.com`.
6. **Create the admin user:** Authentication → Users → *Add user* → email + strong password,
   tick *Auto confirm*. Then in the SQL Editor:

   ```sql
   insert into public.admin_users (user_id)
   select id from auth.users where email = 'you@example.com';
   ```

7. **Project Settings → API:** copy the Project URL, the `anon` key and the `service_role` key.

**Verify RLS** (must return an error / empty, never rows):

```bash
curl -s "https://YOUR-PROJECT.supabase.co/rest/v1/inquiries?select=*" \
  -H "apikey: YOUR_ANON_KEY" -H "Authorization: Bearer YOUR_ANON_KEY"
# expected: {"code":"42501","message":"permission denied for table inquiries", ...}

curl -s "https://YOUR-PROJECT.supabase.co/rest/v1/services?select=slug" \
  -H "apikey: YOUR_ANON_KEY"
# expected: the published services (public content is readable)
```

## 2. Cloudflare Turnstile (spam protection)

1. <https://dash.cloudflare.com> → Turnstile → *Add widget*. Hostnames: your domain (+ `localhost` for testing).
   Mode: *Managed*.
2. Copy the **site key** and **secret key**.

## 3. Resend (lead alert emails)

1. <https://resend.com> → add and **verify your domain** (DNS records).
2. Create an API key (sending access only).
3. Sender e.g. `Website <leads@yourdomain.com>`; alert recipient = your inbox.

Optional Telegram: create a bot with @BotFather, send it a message, get your chat id from
`https://api.telegram.org/bot<TOKEN>/getUpdates`, set `TELEGRAM_ALERTS=true`.

## 4. Vercel

1. **Settings → Environment Variables:** add every variable from `.env.example`
   (Production + Preview). Generate the salt with `openssl rand -hex 32`.
   Double-check that **no secret has a `VITE_` prefix**.
2. **Settings → Git → Deploy Hooks:** create a hook for `main`, put its URL in
   `VERCEL_DEPLOY_HOOK_URL`.
3. **Tighten the CSP:** in `vercel.json` replace `https://*.supabase.co` (3 places) with your exact
   project URL, e.g. `https://abcd1234.supabase.co`.
4. **Domains:** add your domain; Vercel issues HTTPS automatically. Optionally submit the
   domain to <https://hstspreload.org> later (only once every subdomain is HTTPS-only).
5. Merge `feature/site-overhaul` into `main` and let it deploy.

## 5. Search & local presence

- [ ] **Google Business Profile** (<https://business.google.com>) — the biggest win for "wedding
      planner near me". Same name, phone and address as the website.
- [ ] **Google Search Console:** add the domain, submit `https://yourdomain/sitemap.xml`.
- [ ] **Bing Webmaster Tools:** import from Search Console.
- [ ] Test structured data: <https://search.google.com/test/rich-results> → LocalBusiness, no errors.
- [ ] Ask happy clients for **Google reviews** (never write them yourself).
- [ ] Add real Instagram/Facebook/YouTube links in the admin → Site settings.

## 6. Verify the live site

| Check | How | Expected |
| --- | --- | --- |
| Prerendered | `curl -s https://yourdomain/ \| grep -c "Questions, <em>Answered"` | `1` |
| Security headers | <https://securityheaders.com> | A or A+ |
| Real 404 | `curl -sI https://yourdomain/nope` | `HTTP/2 404` |
| Admin hidden | `curl -sI https://yourdomain/admin` | `x-robots-tag: noindex, nofollow` |
| Lighthouse (mobile) | Chrome DevTools → Lighthouse → Mobile | Perf ≥ 90, A11y ≥ 95, BP 100, SEO 100 |
| Lead → DB + email | Submit the form on your phone | Row in Supabase `inquiries`, email arrives within a minute |
| Honeypot | DevTools → fill the hidden `website` field → submit | "Thank you" shown, **no** row created |
| Bad Turnstile | `curl -X POST https://yourdomain/api/inquiry -H 'content-type: application/json' -H 'origin: https://yourdomain' -d '{"name":"T","phone":"9876543210","email":"t@t.co","eventType":"Wedding","consent":true,"turnstileToken":"x"}'` | `403` |
| Rate limit | Submit 6 real enquiries within 10 min | 6th shows "Too many enquiries" |
| Admin MFA | Open `/admin`, sign in | Forced to set up / enter a 6-digit code before seeing leads |
| Publish | Edit a service title in admin → Publish → wait ~2 min | Live page shows the new title |

Locally, `npm test` covers validation, honeypot, Turnstile rejection, rate limiting,
HTML-escaping, CSV formula escaping, URL allow-lists and the publish auth checks (25 tests).
