-- Profiles: one row for each signed-in person.
-- Emails stay in Supabase's own protected area and are not copied here.

create table public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  username text not null
    check (char_length(username) between 2 and 30 and username = btrim(username)),
  country_code text check (country_code ~ '^[A-Z]{2}$'),
  time_zone text check (char_length(time_zone) <= 64),
  -- Matches a local moon sighting that is a day earlier or later.
  day_shift smallint not null default 0 check (day_shift between -1 and 1),
  on_leaderboard boolean not null default true,
  -- Only an admin can change this, to hide a rude name.
  is_hidden boolean not null default false,
  -- An admin can use /admin. The app can't change this: only the SQL Editor can.
  role text not null default 'player' check (role in ('player', 'admin')),
  created_at timestamptz not null default now()
);

-- "Aisha" and "aisha" count as the same name.
create unique index profiles_username_key on public.profiles (lower(username));

alter table public.profiles enable row level security;

-- Start from nothing, then allow only what the app needs.
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant insert (user_id, username, country_code, time_zone, day_shift, on_leaderboard)
  on public.profiles to authenticated;
grant update (user_id, username, country_code, time_zone, day_shift, on_leaderboard)
  on public.profiles to authenticated;
grant select, insert, update, delete on public.profiles to service_role;

create policy "People read their own profile"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "People create their own profile"
  on public.profiles for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "People edit their own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Whether the person asking is an admin. Other rules and functions use this.
create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles as p
    where p.user_id = (select auth.uid()) and p.role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated, service_role;

-- Suggests other names when a username is taken.
-- Returns the names from the list that nobody uses, and nothing about who uses the rest.
create function public.free_usernames(candidates text[])
returns setof text
language sql
stable
security definer
set search_path = ''
as $$
  select c.name
  from unnest(candidates[1:10]) with ordinality as c (name, position)
  where char_length(c.name) between 2 and 30
    and not exists (
      select 1 from public.profiles as p where lower(p.username) = lower(c.name)
    )
  order by c.position;
$$;

revoke all on function public.free_usernames(text[]) from public, anon;
grant execute on function public.free_usernames(text[]) to authenticated, service_role;
