-- Make email optional on enquiries
alter table public.inquiries
  alter column email drop not null,
  drop constraint if exists inquiries_email_check,
  add constraint inquiries_email_check check (email is null or char_length(email) between 3 and 254);
