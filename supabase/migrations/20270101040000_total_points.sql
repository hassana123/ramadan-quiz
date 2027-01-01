-- The leaderboard shows each account's whole total, the same number as on their home page, and
-- every day they play is kept with the account for their streak.
-- It adds to the database and keeps every account, name and score.

-- All points, by day: every quiz and every finished deed, 10 points each. Only for the
-- function below. It gives out totals only, so nobody can see who did a deed, or which one.
-- A guest's later quizzes and deeds stay on their device until they sign in.
create view public.all_points with (security_invoker = true) as
  select s.player_id, s.played_on as day, s.correct_count * 10 as points
  from public.all_scores as s
  union all
  select e.user_id, e.played_on, e.correct_count * 10
  from public.extra_games as e
  union all
  select d.user_id, d.day, 10
  from public.deeds as d
  where d.is_done;

revoke all on public.all_points from public, anon, authenticated;

-- period: "all" for every point so far, "week", or "ramadan" for the latest Ramadan.
create or replace function public.get_leaderboard(
  period text default 'week', today date default null, guest uuid default null
)
returns table (place integer, username text, points integer, is_me boolean, is_guest boolean)
language sql
stable
security definer
set search_path = ''
as $$
  with viewer as (
    select
      case
        when public.is_today_somewhere(today) then today
        else (now() at time zone 'utc')::date
      end as day,
      coalesce((select auth.uid()), guest) as player_id
  ),
  dates as (
    -- Somewhere it may already be tomorrow, so the last day is one later.
    select date '2026-12-01' as first_day, v.day + 1 as last_day
    from viewer as v
    where period = 'all'
    union all
    select date_trunc('week', v.day)::date, date_trunc('week', v.day)::date + 6
    from viewer as v
    where period = 'week'
    union all
    (
      select s.starts_on, s.starts_on + 29
      from public.ramadan_seasons as s, viewer as v
      where period = 'ramadan' and s.starts_on <= v.day
      order by s.starts_on desc
      limit 1
    )
  ),
  totals as (
    select a.player_id, sum(a.points)::integer as points
    from public.all_points as a
    cross join viewer as v
    join dates as d on a.day between d.first_day and least(d.last_day, v.day + 1)
    group by a.player_id
    having sum(a.points) > 0
  ),
  ranked as (
    select
      rank() over (order by t.points desc)::integer as place,
      row_number() over (order by t.points desc, p.is_guest, p.username, p.player_id) as position,
      p.username,
      t.points,
      coalesce(t.player_id = v.player_id, false) as is_me,
      p.is_guest
    from totals as t
    join public.all_players as p on p.player_id = t.player_id
    cross join viewer as v
    where p.is_shown
  )
  select r.place, r.username, r.points, r.is_me, r.is_guest
  from ranked as r
  where r.position <= 100 or r.is_me
  order by r.position;
$$;

-- Lets the app save the days someone played, for their streak. Private, like the rest.
alter table public.progress drop constraint progress_kind_check;
alter table public.progress add constraint progress_kind_check
  check (kind in ('quran', 'memorization', 'dhikr', 'dhikr-today', 'hadith', 'quiz-days'));

-- Tells the app's connection about the changes straight away.
notify pgrst, 'reload schema';
