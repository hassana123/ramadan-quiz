-- Guests on the leaderboard, and counts of what happens in the app.
-- It adds to the database and keeps every account, name and score.

-- ----- Guests who play -----

-- A guest is a random number kept on their device. It is never shown to other players,
-- because whoever has it can play as that guest.
create table public.guest_players (
  id uuid primary key,
  -- null when they didn't choose a name.
  username text check (char_length(username) between 2 and 30 and username = btrim(username)),
  -- Only an admin can change this, to hide a rude name.
  is_hidden boolean not null default false,
  created_at timestamptz not null default now()
);

-- The same as quiz_scores, for guests.
create table public.guest_scores (
  guest_id uuid not null references public.guest_players (id) on delete cascade,
  quiz text not null check (quiz in ('normal', 'ramadan')),
  quiz_date date not null,
  played_on date not null,
  question_ids text[] not null default '{}' check (cardinality(question_ids) <= 10),
  correct_count smallint not null default 0 check (correct_count between 0 and 10),
  primary key (guest_id, quiz, quiz_date)
);

create index guest_scores_played_on on public.guest_scores (played_on);

-- No policies: the app only reaches these through the functions below.
alter table public.guest_players enable row level security;
alter table public.guest_scores enable row level security;
revoke all on public.guest_players, public.guest_scores from public, anon, authenticated;

-- Everyone who plays, and all their scores. Only for the functions below.
create view public.all_players with (security_invoker = true) as
  select
    p.user_id as player_id, p.username, false as is_guest,
    p.on_leaderboard and not p.is_hidden as is_shown
  from public.profiles as p
  union all
  select
    g.id, coalesce(g.username, 'Guest ' || (1000 + abs(hashtext(g.id::text)::bigint) % 9000)), true,
    not g.is_hidden
  from public.guest_players as g;

create view public.all_scores with (security_invoker = true) as
  select q.user_id as player_id, q.quiz, q.quiz_date, q.played_on, q.question_ids, q.correct_count
  from public.quiz_scores as q
  union all
  select g.guest_id, g.quiz, g.quiz_date, g.played_on, g.question_ids, g.correct_count
  from public.guest_scores as g;

revoke all on public.all_players, public.all_scores from public, anon, authenticated;

-- Stops answers for a quiz that isn't open, for accounts and guests.
create function public.check_quiz(
  quiz_kind text, quiz_day date, today date, questions text[], choices smallint[]
)
returns void
language plpgsql
stable
set search_path = ''
as $$
begin
  if today is null or not public.is_today_somewhere(today) then
    raise exception 'That date is not today.';
  end if;
  if coalesce(cardinality(questions), 0) not between 1 and 10
    or cardinality(questions) is distinct from cardinality(choices) then
    raise exception 'Send 1 to 10 answers.';
  end if;

  if quiz_kind = 'normal' then
    if quiz_day is distinct from today then
      raise exception 'That quiz is not for today.';
    end if;
  elsif quiz_kind = 'ramadan' then
    if quiz_day is null or quiz_day > today or not exists (
      select 1 from public.ramadan_seasons as s
      where quiz_day between s.starts_on and s.starts_on + 29
        and today < s.starts_on + 120
    ) then
      raise exception 'That Ramadan day is not open.';
    end if;
  else
    raise exception 'Unknown quiz.';
  end if;
end;
$$;

revoke all on function public.check_quiz(text, date, date, text[], smallint[])
  from public, anon, authenticated;

-- Marks new answers and adds them to a score. Only the first answer to a question counts, and
-- only the first 10 questions.
create function public.mark_answers(
  questions text[], choices smallint[], inout done text[], inout correct smallint
)
language plpgsql
stable
set search_path = ''
as $$
declare
  right_option smallint;
begin
  for i in 1 .. cardinality(questions) loop
    exit when cardinality(done) >= 10;
    continue when questions[i] = any (done);

    select k.correct_option into right_option
    from public.quiz_answer_key as k where k.question_id = questions[i];
    if not found then
      raise exception 'Unknown question.';
    end if;

    done := done || questions[i];
    if choices[i] = right_option then
      correct := correct + 1;
    end if;
  end loop;
end;
$$;

revoke all on function public.mark_answers(text[], smallint[], text[], smallint)
  from public, anon, authenticated;

-- The same as before, now sharing its rules with guests.
create or replace function public.save_answers(
  quiz_kind text, quiz_day date, today date, questions text[], choices smallint[]
)
returns table (answered integer, correct integer)
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  player uuid := (select auth.uid());
  score public.quiz_scores;
begin
  if player is null then
    raise exception 'Sign in to save a score.';
  end if;
  perform public.check_quiz(quiz_kind, quiz_day, today, questions, choices);

  insert into public.quiz_scores (user_id, quiz, quiz_date, played_on)
  values (player, quiz_kind, quiz_day, today)
  on conflict do nothing;

  -- Locks the row, so two devices can't add answers at the same moment.
  select * into score from public.quiz_scores as q
  where q.user_id = player and q.quiz = quiz_kind and q.quiz_date = quiz_day
  for update;

  select m.done, m.correct into score.question_ids, score.correct_count
  from public.mark_answers(questions, choices, score.question_ids, score.correct_count) as m;

  update public.quiz_scores as q
  set question_ids = score.question_ids, correct_count = score.correct_count
  where q.user_id = player and q.quiz = quiz_kind and q.quiz_date = quiz_day;

  return query select cardinality(score.question_ids), score.correct_count::integer;
end;
$$;

-- A name as it may be shown, or null when it is too short or too long.
create function public.clean_guest_name(name text)
returns text
language sql
immutable
set search_path = ''
as $$
  select case when char_length(btrim(name)) between 2 and 30 then btrim(name) end;
$$;

revoke all on function public.clean_guest_name(text) from public, anon, authenticated;

-- Saves a guest's answers so far, with the name on their device.
create function public.save_guest_answers(
  guest uuid, guest_name text,
  quiz_kind text, quiz_day date, today date, questions text[], choices smallint[]
)
returns table (answered integer, correct integer)
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  score public.guest_scores;
begin
  if guest is null then
    raise exception 'Guests need a number.';
  end if;
  perform public.check_quiz(quiz_kind, quiz_day, today, questions, choices);

  insert into public.guest_players as g (id, username)
  values (guest, public.clean_guest_name(guest_name))
  on conflict (id) do update set username = excluded.username;

  insert into public.guest_scores (guest_id, quiz, quiz_date, played_on)
  values (guest, quiz_kind, quiz_day, today)
  on conflict do nothing;

  select * into score from public.guest_scores as q
  where q.guest_id = guest and q.quiz = quiz_kind and q.quiz_date = quiz_day
  for update;

  select m.done, m.correct into score.question_ids, score.correct_count
  from public.mark_answers(questions, choices, score.question_ids, score.correct_count) as m;

  update public.guest_scores as q
  set question_ids = score.question_ids, correct_count = score.correct_count
  where q.guest_id = guest and q.quiz = quiz_kind and q.quiz_date = quiz_day;

  return query select cardinality(score.question_ids), score.correct_count::integer;
end;
$$;

revoke all on function public.save_guest_answers(uuid, text, text, date, date, text[], smallint[])
  from public;
grant execute on function public.save_guest_answers(uuid, text, text, date, date, text[], smallint[])
  to anon, authenticated;

-- Changes the name of a guest who has played. Does nothing for anyone else.
create function public.rename_guest(guest uuid, guest_name text)
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  update public.guest_players as g
  set username = public.clean_guest_name(guest_name)
  where g.id = guest;
$$;

revoke all on function public.rename_guest(uuid, text) from public;
grant execute on function public.rename_guest(uuid, text) to anon, authenticated;

-- When a guest signs in, their scores move to the account and the guest is removed.
-- A quiz the account already played keeps the account's score.
create function public.claim_guest(guest uuid)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  player uuid := (select auth.uid());
begin
  if player is null then
    raise exception 'Sign in first.';
  end if;
  -- Someone an admin has hidden can't come back by signing in.
  if exists (select 1 from public.guest_players as g where g.id = guest and g.is_hidden) then
    return;
  end if;
  insert into public.quiz_scores (user_id, quiz, quiz_date, played_on, question_ids, correct_count)
  select player, s.quiz, s.quiz_date, s.played_on, s.question_ids, s.correct_count
  from public.guest_scores as s
  where s.guest_id = guest
  on conflict do nothing;
  delete from public.guest_players as g where g.id = guest;
end;
$$;

revoke all on function public.claim_guest(uuid) from public, anon;
grant execute on function public.claim_guest(uuid) to authenticated;

-- The leaderboard, now with guests. is_guest puts the badge next to their name.
-- guest: the viewer's own guest number, so they can find themselves.
drop function public.get_leaderboard(text, date);
create function public.get_leaderboard(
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
    select date_trunc('week', v.day)::date as first_day, date_trunc('week', v.day)::date + 6 as last_day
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
    select q.player_id, sum(q.correct_count)::integer * 10 as points
    from public.all_scores as q
    join dates as d on q.played_on between d.first_day and d.last_day
    group by q.player_id
    having sum(q.correct_count) > 0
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

revoke all on function public.get_leaderboard(text, date, uuid) from public;
grant execute on function public.get_leaderboard(text, date, uuid) to anon, authenticated, service_role;

-- ----- The admin pages, now with guests -----

-- The overview counts guests who played too. Accounts and names are still accounts only.
create or replace function public.admin_overview(today date)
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
        'players', count(distinct q.player_id),
        'quizzes', count(*),
        'answered', coalesce(sum(cardinality(q.question_ids)), 0),
        'correct', coalesce(sum(q.correct_count), 0)
      )
      from public.all_scores as q
      where q.played_on between monday and monday + 6
    ),
    'days', (
      select jsonb_agg(
        jsonb_build_object('day', d.day, 'players', d.players, 'quizzes', d.quizzes)
        order by d.day
      )
      from (
        select s.day::date as day, count(distinct q.player_id) as players, count(q.player_id) as quizzes
        from generate_series(today - 13, today, interval '1 day') as s (day)
        left join public.all_scores as q on q.played_on = s.day::date
        group by s.day
      ) as d
    )
  );
end;
$$;

-- How each Ramadan day went, guests too.
create or replace function public.admin_day_results(season smallint)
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
    from public.all_scores as q
    join public.ramadan_seasons as s
      on s.year = season and q.quiz_date between s.starts_on and s.starts_on + 29
    where q.quiz = 'ramadan'
    group by q.quiz_date, s.starts_on
    order by q.quiz_date;
end;
$$;

-- The players, with guests who have played. The rest is as before.
drop function public.admin_players(text, text, integer);
create function public.admin_players(search text, sort_by text, page integer)
returns table (
  user_id uuid, username text, joined_at timestamptz, quizzes integer, points integer,
  last_played date, is_hidden boolean, is_guest boolean, total integer
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_admin();
  return query
    with people as (
      select u.id, p.username, u.created_at, coalesce(p.is_hidden, false) as is_hidden, false as is_guest
      from auth.users as u
      left join public.profiles as p on p.user_id = u.id
      union all
      select g.id, a.username, g.created_at, g.is_hidden, true
      from public.guest_players as g
      join public.all_players as a on a.player_id = g.id
    ),
    players as (
      select
        p.id, p.username, p.created_at, p.is_hidden, p.is_guest,
        count(q.player_id)::integer as quizzes,
        (coalesce(sum(q.correct_count), 0) * 10)::integer as points,
        max(q.played_on) as last_played
      from people as p
      left join public.all_scores as q on q.player_id = p.id
      where coalesce(btrim(search), '') = ''
        or position(lower(btrim(search)) in lower(p.username)) > 0
      group by p.id, p.username, p.created_at, p.is_hidden, p.is_guest
    )
    select
      a.id, a.username, a.created_at, a.quizzes, a.points, a.last_played,
      a.is_hidden, a.is_guest, (count(*) over ())::integer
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

-- Hides a player or a guest from the leaderboard, or puts them back.
create or replace function public.admin_set_hidden(player uuid, hidden boolean)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  perform public.require_admin();
  update public.profiles as p set is_hidden = hidden where p.user_id = player;
  if found then
    return;
  end if;
  update public.guest_players as g set is_hidden = hidden where g.id = player;
  if not found then
    raise exception 'That player has no name yet.';
  end if;
end;
$$;

-- ----- What happens in the app -----

-- Counts visits, pages and quizzes, for guests as well as players with accounts.
-- One row for each device, day and action. It never holds a name, account, email or address,
-- and the device number is random and not the guest's number above, so nobody can be looked up.

create table public.app_activity (
  device_id uuid not null,
  day date not null,
  action text not null,
  is_guest boolean not null,
  times integer not null default 1,
  primary key (day, device_id, action, is_guest)
);

-- No policies: the app can only add to it, and read totals, through the functions below.
alter table public.app_activity enable row level security;
revoke all on public.app_activity from public, anon, authenticated;

-- Adds one to an action. Anyone can call it, so the actions are a fixed list.
-- What admins do isn't counted.
create function public.record_activity(device uuid, today date, action_name text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if device is null or today is null or not public.is_today_somewhere(today) then
    return;
  end if;
  if action_name is null or action_name not in (
    'open', 'choose_guest', 'share',
    'quiz_start', 'quiz_finish', 'ramadan_start', 'ramadan_finish',
    'see_home', 'see_quiz', 'see_ramadan', 'see_rooms', 'see_leaderboard', 'see_quran',
    'see_memorization', 'see_hadith', 'see_deeds', 'see_tasbih'
  ) then
    return;
  end if;
  if public.is_admin() then
    return;
  end if;

  insert into public.app_activity as a (device_id, day, action, is_guest)
  values (device, today, action_name, (select auth.uid()) is null)
  on conflict (day, device_id, action, is_guest)
  do update set times = least(a.times + 1, 500); -- one device can't run the numbers up
end;
$$;

revoke all on function public.record_activity(uuid, date, text) from public;
grant execute on function public.record_activity(uuid, date, text) to anon, authenticated;

-- The numbers on the activity page. today: the date where the admin is.
-- A guest is a device that didn't sign in on that day, or in that week for the week's numbers.
-- days:    the last 14 days: [{ "day": "2027-02-08", "guests": 30, "members": 12 }]
-- actions: the last 7 days: [{ "action": "quiz_start", "people": 20, "guests": 14, "times": 35 }]
create function public.admin_activity(today date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_admin();
  return jsonb_build_object(
    'week', (
      select jsonb_build_object(
        'guests', count(*) filter (where d.is_guest),
        'members', count(*) filter (where not d.is_guest)
      )
      from (
        select bool_and(a.is_guest) as is_guest
        from public.app_activity as a
        where a.day between today - 6 and today
        group by a.device_id
      ) as d
    ),
    'guest_players', (
      select count(distinct a.device_id)
      from public.app_activity as a
      where a.day between today - 6 and today
        and a.is_guest and a.action in ('quiz_start', 'ramadan_start')
    ),
    'days', (
      select jsonb_agg(
        jsonb_build_object('day', s.day::date, 'guests', d.guests, 'members', d.members)
        order by s.day
      )
      from generate_series(today - 13, today, interval '1 day') as s (day)
      cross join lateral (
        select
          count(*) filter (where v.is_guest) as guests,
          count(*) filter (where not v.is_guest) as members
        from (
          select bool_and(a.is_guest) as is_guest
          from public.app_activity as a
          where a.day = s.day::date
          group by a.device_id
        ) as v
      ) as d
    ),
    'actions', (
      select coalesce(jsonb_agg(to_jsonb(t)), '[]'::jsonb)
      from (
        select
          a.action,
          count(distinct a.device_id) as people,
          count(distinct a.device_id) filter (where a.is_guest) as guests,
          sum(a.times) as times
        from public.app_activity as a
        where a.day between today - 6 and today
        group by a.action
      ) as t
    )
  );
end;
$$;

revoke all on function public.admin_activity(date) from public, anon;
grant execute on function public.admin_activity(date) to authenticated;

-- Tells the app's connection about the new functions straight away.
notify pgrst, 'reload schema';
