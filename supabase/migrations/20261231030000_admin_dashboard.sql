-- What the admin pages show: how many people play, how each Ramadan day went, and the players.
-- Every function checks that the person asking is an admin. None of them gives out emails.

create function public.require_admin()
returns void
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Admins only.' using errcode = '42501';
  end if;
end;
$$;

revoke all on function public.require_admin() from public, anon, authenticated;

-- The numbers on the overview. today: the date where the admin is.
-- days has the last 14 days: [{ "day": "2027-02-08", "players": 12, "quizzes": 15 }]
create function public.admin_overview(today date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  monday date := date_trunc('week', today)::date;
begin
  perform public.require_admin();
  return jsonb_build_object(
    'accounts', (select count(*) from auth.users),
    'new_accounts', (
      select count(*) from auth.users as u where u.created_at > now() - interval '7 days'
    ),
    'named', (select count(*) from public.profiles),
    'hidden', (select count(*) from public.profiles as p where p.is_hidden),
    'week', (
      select jsonb_build_object(
        'players', count(distinct q.user_id),
        'quizzes', count(*),
        'answered', coalesce(sum(cardinality(q.question_ids)), 0),
        'correct', coalesce(sum(q.correct_count), 0)
      )
      from public.quiz_scores as q
      where q.played_on between monday and monday + 6
    ),
    'days', (
      select jsonb_agg(
        jsonb_build_object('day', d.day, 'players', d.players, 'quizzes', d.quizzes)
        order by d.day
      )
      from (
        select s.day::date as day, count(distinct q.user_id) as players, count(q.user_id) as quizzes
        from generate_series(today - 13, today, interval '1 day') as s (day)
        left join public.quiz_scores as q on q.played_on = s.day::date
        group by s.day
      ) as d
    )
  );
end;
$$;

revoke all on function public.admin_overview(date) from public, anon;
grant execute on function public.admin_overview(date) to authenticated;

-- How many people played each Ramadan day, and their average right answers out of 10.
-- Only finished quizzes count towards the average.
create function public.admin_day_results(season smallint)
returns table (day integer, players integer, average numeric)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_admin();
  return query
    select
      q.quiz_date - s.starts_on + 1,
      count(*)::integer,
      round(avg(q.correct_count) filter (where cardinality(q.question_ids) = 10), 1)
    from public.quiz_scores as q
    join public.ramadan_seasons as s
      on s.year = season and q.quiz_date between s.starts_on and s.starts_on + 29
    where q.quiz = 'ramadan'
    group by q.quiz_date, s.starts_on
    order by q.quiz_date;
end;
$$;

revoke all on function public.admin_day_results(smallint) from public, anon;
grant execute on function public.admin_day_results(smallint) to authenticated;

-- The players, 25 at a time. page starts at 0.
-- search: part of a username. sort_by: 'newest', 'points' or 'recent'.
-- username is null until someone chooses one. total is how many match the search.
create function public.admin_players(search text, sort_by text, page integer)
returns table (
  user_id uuid, username text, joined_at timestamptz, quizzes integer, points integer,
  last_played date, is_hidden boolean, total integer
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_admin();
  return query
    with players as (
      select
        u.id, p.username, u.created_at, p.is_hidden,
        count(q.user_id)::integer as quizzes,
        (coalesce(sum(q.correct_count), 0) * 10)::integer as points,
        max(q.played_on) as last_played
      from auth.users as u
      left join public.profiles as p on p.user_id = u.id
      left join public.quiz_scores as q on q.user_id = u.id
      where coalesce(btrim(search), '') = ''
        or position(lower(btrim(search)) in lower(p.username)) > 0
      group by u.id, p.user_id
    )
    select
      a.id, a.username, a.created_at, a.quizzes, a.points, a.last_played,
      coalesce(a.is_hidden, false), (count(*) over ())::integer
    from players as a
    order by
      case when sort_by = 'points' then a.points end desc nulls last,
      case when sort_by = 'recent' then a.last_played end desc nulls last,
      a.created_at desc, a.id
    limit 25 offset greatest(page, 0) * 25;
end;
$$;

revoke all on function public.admin_players(text, text, integer) from public, anon;
grant execute on function public.admin_players(text, text, integer) to authenticated;

-- Takes a player off the leaderboard, for example for a rude name, or puts them back.
-- Their points are kept, and they can still play.
create function public.admin_set_hidden(player uuid, hidden boolean)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  perform public.require_admin();
  update public.profiles as p set is_hidden = hidden where p.user_id = player;
  if not found then
    raise exception 'That player has no name yet.';
  end if;
end;
$$;

revoke all on function public.admin_set_hidden(uuid, boolean) from public, anon;
grant execute on function public.admin_set_hidden(uuid, boolean) to authenticated;
