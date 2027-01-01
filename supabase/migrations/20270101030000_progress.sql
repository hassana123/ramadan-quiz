-- Qur'an reading, memorization, tasbih and saved hadith, kept with the account so they are
-- there on every device.
-- It adds to the database and keeps every account, name and score.

-- One small row for each thing saved, such as the pages read on one day. The app decides what
-- each row means: see src/lib/progress.js. It is private: only the person can read it, and no
-- admin page or leaderboard uses it.
create table public.progress (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null
    check (kind in ('quran', 'memorization', 'dhikr', 'dhikr-today', 'hadith')),
  item text not null check (char_length(item) between 1 and 80),
  -- null when the person removed it.
  value jsonb check (pg_column_size(value) < 16000),
  primary key (user_id, kind, item)
);

alter table public.progress enable row level security;

revoke all on public.progress from public, anon, authenticated;
grant select, insert, update on public.progress to authenticated;

create policy "People read their own progress"
  on public.progress for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "People save their own progress"
  on public.progress for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "People change their own progress"
  on public.progress for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Tells the app's connection about the new table straight away.
notify pgrst, 'reload schema';
