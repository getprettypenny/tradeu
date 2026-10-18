-- Account progress for src/lib/supabase.js (syncProgress / restoreProgress).
-- Run in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- Safe to run more than once: it only adds what's missing.
--
-- Only signed-in players (the `authenticated` role) get access, and row
-- level security limits each of them to their own row. Anonymous
-- visitors (`anon`) get nothing.

create table if not exists public.player_progress (
  user_id uuid primary key references auth.users (id) on delete cascade
);

alter table public.player_progress add column if not exists completed_lessons text[] not null default '{}';
alter table public.player_progress add column if not exists bolts integer not null default 0;
alter table public.player_progress add column if not exists xp integer not null default 0;
alter table public.player_progress add column if not exists updated_at timestamptz not null default now();

alter table public.player_progress enable row level security;

grant select, insert, update on public.player_progress to authenticated;

drop policy if exists "Players read their own progress" on public.player_progress;
create policy "Players read their own progress"
  on public.player_progress for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Players create their own progress" on public.player_progress;
create policy "Players create their own progress"
  on public.player_progress for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Players update their own progress" on public.player_progress;
create policy "Players update their own progress"
  on public.player_progress for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Check: should list user_id, completed_lessons, bolts, xp, updated_at
-- and the three policies above.
select column_name, data_type from information_schema.columns
  where table_schema = 'public' and table_name = 'player_progress'
union all
select 'policy: ' || policyname, cmd from pg_policies
  where schemaname = 'public' and tablename = 'player_progress';
