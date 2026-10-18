-- Account progress for src/lib/supabase.js (syncProgress / restoreProgress).
-- Run once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
--
-- Row level security means each signed-in player can only read and write
-- their own row, even though the app talks to the database directly with
-- the public anon key.

create table if not exists public.player_progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  completed_lessons text[] not null default '{}',
  bolts integer not null default 0,
  xp integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.player_progress enable row level security;

create policy "Players read their own progress"
  on public.player_progress for select
  using (auth.uid() = user_id);

create policy "Players create their own progress"
  on public.player_progress for insert
  with check (auth.uid() = user_id);

create policy "Players update their own progress"
  on public.player_progress for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
