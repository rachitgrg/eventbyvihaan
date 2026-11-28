-- Optional Instagram Reel / video review link for testimonials
alter table public.testimonials
  add column if not exists instagram_url text check (char_length(instagram_url) <= 500);
