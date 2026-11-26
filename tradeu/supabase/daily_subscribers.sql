-- Emails that asked for the Daily Inspection by email (the /daily page).
-- Run in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- Safe to run more than once.
--
-- Visitors (`anon`) can only ADD an email: they can't read, change or
-- delete anyone's row. The daily sender reads the list with the
-- service-role key, which skips row level security.

create table if not exists public.daily_subscribers (
  email text primary key,
  created_at timestamptz not null default now(),
  source text,
  utm jsonb,
  -- Goes in every email's unsubscribe link, so the link can't be guessed.
  unsubscribe_token uuid not null default gen_random_uuid(),
  unsubscribed_at timestamptz,
  last_sent_on date
);

-- 25 Days of Electricity: the day a path player started (their Day 1).
-- Set for path signups only; the email sends them their next day.
alter table public.daily_subscribers add column if not exists path_start date;

alter table public.daily_subscribers enable row level security;

-- Supabase gives new tables full access by default; take that back,
-- then allow only adding an email (plus where it came from).
revoke all on public.daily_subscribers from anon, authenticated;
grant insert (email, source, utm, path_start) on public.daily_subscribers to anon, authenticated;
-- The daily email sender (service key) reads the list and marks sends
-- and unsubscribes. Newer Supabase projects don't grant this by default.
grant select, update on public.daily_subscribers to service_role;

drop policy if exists "Anyone can subscribe" on public.daily_subscribers;
create policy "Anyone can subscribe"
  on public.daily_subscribers for insert to anon, authenticated
  with check (email ~* '^[^\s@]+@[^\s@]+\.[^\s@]+$');

-- Check: should show the table's columns.
select column_name, data_type from information_schema.columns
where table_schema = 'public' and table_name = 'daily_subscribers';
