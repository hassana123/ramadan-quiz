-- Daily deeds, saved with the account so they are there on every device.
-- It adds to the database and keeps every account, name and score.

-- One row for each day. Deeds are private: only the person can read them, and no admin page or
-- leaderboard uses them.
create table public.deeds (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  day date not null,
  -- The idea they chose, from src/lib/deeds.js. null when it was never written down.
  deed_id text check (char_length(deed_id) between 1 and 40),
  is_done boolean not null default false,
  primary key (user_id, day),
  check (day between date '2026-12-01' and date '2100-01-01')
);

alter table public.deeds enable row level security;

revoke all on public.deeds from public, anon, authenticated;
grant select, insert, update on public.deeds to authenticated;

create policy "People read their own deeds"
  on public.deeds for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "People save their own deeds"
  on public.deeds for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "People change their own deeds"
  on public.deeds for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Tells the app's connection about the new table straight away.
notify pgrst, 'reload schema';
