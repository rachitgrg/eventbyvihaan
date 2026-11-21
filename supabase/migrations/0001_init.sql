-- Event By Vihaan — initial schema
-- Apply with the Supabase CLI (`supabase db push`) or paste into the SQL editor.
--
-- Security model
--   * RLS is enabled on every table.
--   * anon (the public site) can read only PUBLISHED content and site settings.
--     It has no access at all to inquiries, lead_activity or admin_users.
--   * Leads are inserted only by api/inquiry.js using the service-role key,
--     which bypasses RLS and never reaches the browser.
--   * Admins = row in admin_users AND a session that passed TOTP MFA (aal2).

-- ─────────────────────────────────────────────────────────────
-- Helpers
-- ─────────────────────────────────────────────────────────────
create table public.admin_users (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- SECURITY DEFINER so policies can consult admin_users regardless of its RLS.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(auth.jwt() ->> 'aal', '') = 'aal2'
     and exists (select 1 from public.admin_users a where a.user_id = auth.uid());
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ─────────────────────────────────────────────────────────────
-- Leads
-- ─────────────────────────────────────────────────────────────
create type public.inquiry_status as enum ('new', 'contacted', 'quoted', 'booked', 'lost');

create table public.inquiries (
  id           uuid primary key default gen_random_uuid(),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  name         text not null check (char_length(name) between 1 and 100),
  phone        text not null check (char_length(phone) between 10 and 20),
  email        text not null check (char_length(email) between 3 and 254),
  event_type   text not null check (char_length(event_type) <= 60),
  event_date   date,
  city         text check (char_length(city) <= 80),
  guests       text check (char_length(guests) <= 40),
  budget       text check (char_length(budget) <= 40),
  message      text check (char_length(message) <= 2000),
  status       public.inquiry_status not null default 'new',
  notes        text check (char_length(notes) <= 10000),
  follow_up_at timestamptz,
  source       text not null default 'website' check (char_length(source) <= 40),
  consent_at   timestamptz not null,
  ip_hash      text not null check (ip_hash ~ '^[0-9a-f]{64}$'),
  user_agent   text check (char_length(user_agent) <= 300)
);

create index inquiries_created_at_idx on public.inquiries (created_at desc);
create index inquiries_status_idx on public.inquiries (status);
create index inquiries_rate_limit_idx on public.inquiries (ip_hash, created_at desc);

create trigger inquiries_touch before update on public.inquiries
  for each row execute function public.touch_updated_at();

create table public.lead_activity (
  id          bigint generated always as identity primary key,
  inquiry_id  uuid not null references public.inquiries (id) on delete cascade,
  created_at  timestamptz not null default now(),
  actor       uuid references auth.users (id) on delete set null,
  kind        text not null check (kind in ('created', 'status', 'note', 'follow_up')),
  detail      jsonb not null default '{}'::jsonb
);

create index lead_activity_inquiry_idx on public.lead_activity (inquiry_id, created_at desc);

-- History is written by the database itself, so it can't be forged from the client.
create or replace function public.log_inquiry_activity()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.lead_activity (inquiry_id, actor, kind, detail)
    values (new.id, null, 'created', jsonb_build_object('source', new.source));
    return new;
  end if;

  if new.status is distinct from old.status then
    insert into public.lead_activity (inquiry_id, actor, kind, detail)
    values (new.id, auth.uid(), 'status', jsonb_build_object('from', old.status, 'to', new.status));
  end if;
  if new.notes is distinct from old.notes then
    insert into public.lead_activity (inquiry_id, actor, kind, detail)
    values (new.id, auth.uid(), 'note', jsonb_build_object('notes', left(coalesce(new.notes, ''), 500)));
  end if;
  if new.follow_up_at is distinct from old.follow_up_at then
    insert into public.lead_activity (inquiry_id, actor, kind, detail)
    values (new.id, auth.uid(), 'follow_up', jsonb_build_object('at', new.follow_up_at));
  end if;
  return new;
end;
$$;

create trigger inquiries_activity after insert or update on public.inquiries
  for each row execute function public.log_inquiry_activity();

-- ─────────────────────────────────────────────────────────────
-- Site content (read by the build to prerender the landing page)
-- ─────────────────────────────────────────────────────────────
create table public.testimonials (
  id           uuid primary key default gen_random_uuid(),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  name         text not null check (char_length(name) between 1 and 100),
  event        text check (char_length(event) <= 120),
  text         text not null check (char_length(text) between 1 and 1200),
  rating       smallint not null default 5 check (rating between 1 and 5),
  consent_note text check (char_length(consent_note) <= 500), -- where/when the client agreed to publication
  published    boolean not null default false,
  sort_order   integer not null default 0
);

create table public.services (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  slug        text not null unique check (slug ~ '^[a-z0-9-]{1,60}$'),
  title       text not null check (char_length(title) between 1 and 60),
  subtitle    text check (char_length(subtitle) <= 80),
  description text check (char_length(description) <= 300),
  alt         text not null check (char_length(alt) between 1 and 200),
  image_url   text not null check (char_length(image_url) <= 500),
  video_url   text check (char_length(video_url) <= 500),
  published   boolean not null default true,
  sort_order  integer not null default 0
);

create table public.gallery_items (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  slug        text not null unique check (slug ~ '^[a-z0-9-]{1,60}$'),
  alt         text not null check (char_length(alt) between 1 and 200),
  image_url   text not null check (char_length(image_url) <= 500),
  video_url   text check (char_length(video_url) <= 500),
  published   boolean not null default true,
  sort_order  integer not null default 0
);

-- Key/value settings. Key 'site' holds the same shape as src/content/site.json.
create table public.site_settings (
  key        text primary key check (key ~ '^[a-z_]{1,40}$'),
  value      jsonb not null,
  updated_at timestamptz not null default now()
);

create trigger testimonials_touch before update on public.testimonials for each row execute function public.touch_updated_at();
create trigger services_touch before update on public.services for each row execute function public.touch_updated_at();
create trigger gallery_items_touch before update on public.gallery_items for each row execute function public.touch_updated_at();
create trigger site_settings_touch before update on public.site_settings for each row execute function public.touch_updated_at();

-- ─────────────────────────────────────────────────────────────
-- Row-level security
-- ─────────────────────────────────────────────────────────────
alter table public.admin_users   enable row level security;
alter table public.inquiries     enable row level security;
alter table public.lead_activity enable row level security;
alter table public.testimonials  enable row level security;
alter table public.services      enable row level security;
alter table public.gallery_items enable row level security;
alter table public.site_settings enable row level security;

-- Defence in depth: the public role can't even attempt to touch private tables.
revoke all on table public.inquiries, public.lead_activity, public.admin_users from anon;
revoke all on sequence public.lead_activity_id_seq from anon;

-- Explicit table-level grants (RLS policies below enforce row access)
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;

grant select on public.admin_users to authenticated;
grant select, update, delete on public.inquiries to authenticated;
grant select on public.lead_activity to authenticated;
grant all on public.testimonials, public.services, public.gallery_items, public.site_settings to authenticated;

grant select on public.testimonials, public.services, public.gallery_items, public.site_settings to anon;

-- admin_users: a signed-in user may see only their own membership row. No writes
-- from the API at all — add admins with SQL (see docs/SETUP.md).
create policy "own membership" on public.admin_users
  for select to authenticated using (user_id = (select auth.uid()));

-- inquiries: admins (aal2) read/update/delete. Nobody inserts through the API.
create policy "admins read leads" on public.inquiries
  for select to authenticated using ((select public.is_admin()));
create policy "admins update leads" on public.inquiries
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins delete leads" on public.inquiries
  for delete to authenticated using ((select public.is_admin()));

-- lead_activity: read-only for admins; rows come from the trigger.
create policy "admins read activity" on public.lead_activity
  for select to authenticated using ((select public.is_admin()));

-- Content tables: public reads published rows, admins do everything.
create policy "public reads published" on public.testimonials
  for select to anon, authenticated using (published or (select public.is_admin()));
create policy "admins write" on public.testimonials
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "public reads published" on public.services
  for select to anon, authenticated using (published or (select public.is_admin()));
create policy "admins write" on public.services
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "public reads published" on public.gallery_items
  for select to anon, authenticated using (published or (select public.is_admin()));
create policy "admins write" on public.gallery_items
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "public reads settings" on public.site_settings
  for select to anon, authenticated using (true);
create policy "admins write" on public.site_settings
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- ─────────────────────────────────────────────────────────────
-- Storage: public-read "media" bucket, admin-only writes
-- ─────────────────────────────────────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media',
  'media',
  true,
  20 * 1024 * 1024, -- 20 MB (encode videos first: scripts/encode-videos.md)
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'video/mp4']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Public files are served by URL without a select policy; listing is admin-only.
create policy "admins list media" on storage.objects
  for select to authenticated using (bucket_id = 'media' and (select public.is_admin()));
create policy "admins upload media" on storage.objects
  for insert to authenticated with check (bucket_id = 'media' and (select public.is_admin()));
create policy "admins update media" on storage.objects
  for update to authenticated using (bucket_id = 'media' and (select public.is_admin()))
  with check (bucket_id = 'media' and (select public.is_admin()));
create policy "admins delete media" on storage.objects
  for delete to authenticated using (bucket_id = 'media' and (select public.is_admin()));
