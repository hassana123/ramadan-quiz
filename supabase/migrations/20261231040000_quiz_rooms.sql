-- Quiz rooms: signed-in players answer the same questions at the same time, and the first
-- right answer gets the points. The database decides who was first.
-- Room points stay in the room. They never reach the leaderboard.

create table public.quiz_rooms (
  id uuid primary key default gen_random_uuid(),
  -- Easy to read out: no I, L, O, 0 or 1.
  code text not null unique check (code ~ '^[A-HJKMNP-Z2-9]{6}$'),
  host_id uuid not null references auth.users (id) on delete cascade,
  status text not null default 'lobby' check (status in ('lobby', 'playing', 'finished')),
  question_ids text[] not null check (cardinality(question_ids) = 10),
  -- The question being played, from 1. It opens at opens_at and is over from over_at.
  number smallint not null default 1 check (number between 1 and 10),
  opens_at timestamptz,
  over_at timestamptz,
  winner_id uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.quiz_room_players (
  room_id uuid not null references public.quiz_rooms (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  points smallint not null default 0,
  -- Their one answer to the question being played. choice is null when they haven't answered.
  answered_number smallint not null default 0,
  choice smallint check (choice between 0 and 3),
  joined_at timestamptz not null default clock_timestamp(),
  seen_at timestamptz not null default clock_timestamp(),
  primary key (room_id, user_id)
);

create index quiz_room_players_user_id on public.quiz_room_players (user_id);
create index quiz_rooms_host_id on public.quiz_rooms (host_id);
create index quiz_rooms_winner_id on public.quiz_rooms (winner_id);

-- Nobody reads these tables directly. The app only calls the functions below.
alter table public.quiz_rooms enable row level security;
alter table public.quiz_room_players enable row level security;
revoke all on public.quiz_rooms, public.quiz_room_players from anon, authenticated;

-- The rules of the game, in seconds.
create function public.room_rules(
  out answer_time integer, out result_time integer, out ready_time integer,
  out away_after integer, out most_players integer
)
language sql
immutable
set search_path = ''
as $$ select 20, 6, 3, 15, 10; $$;

-- Finds a room and locks it, so answers are handled one at a time, in the order they arrive.
create function public.lock_room(room_code text)
returns public.quiz_rooms
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  room public.quiz_rooms;
begin
  select * into room from public.quiz_rooms as r
  where r.code = upper(btrim(room_code))
  for update;
  if not found then
    raise exception 'room_not_found';
  end if;
  return room;
end;
$$;

-- Moves the game on when it is time: ends a question, opens the next one, or finishes.
-- It runs whenever a player asks for the room, so no timer is needed on the server.
create function public.move_room_on(room public.quiz_rooms)
returns public.quiz_rooms
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  moment timestamptz := clock_timestamp();
  rules record;
  next_host uuid;
begin
  select * into rules from public.room_rules();

  -- When the host has gone, the player who has been here longest takes over.
  if not exists (
    select 1 from public.quiz_room_players as p
    where p.room_id = room.id and p.user_id = room.host_id
      and p.seen_at > moment - make_interval(secs => rules.away_after)
  ) then
    select p.user_id into next_host from public.quiz_room_players as p
    where p.room_id = room.id and p.seen_at > moment - make_interval(secs => rules.away_after)
    order by p.joined_at limit 1;
    room.host_id := coalesce(next_host, room.host_id);
  end if;

  if room.status = 'playing' then
    if room.over_at is null and moment > room.opens_at then
      if moment >= room.opens_at + make_interval(secs => rules.answer_time) then
        room.over_at := moment;
      elsif not exists (
        -- Everyone who is still here has answered, and nobody was right.
        select 1 from public.quiz_room_players as p
        where p.room_id = room.id and p.answered_number < room.number
          and p.seen_at > moment - make_interval(secs => rules.away_after)
      ) then
        room.over_at := moment;
      end if;
    end if;

    if room.over_at is not null
      and moment >= room.over_at + make_interval(secs => rules.result_time) then
      if room.number = cardinality(room.question_ids) then
        room.status := 'finished';
      else
        room.number := room.number + 1;
        room.opens_at := moment + make_interval(secs => rules.ready_time);
        room.over_at := null;
        room.winner_id := null;
      end if;
    end if;
  end if;

  update public.quiz_rooms as r
  set host_id = room.host_id, status = room.status, number = room.number,
    opens_at = room.opens_at, over_at = room.over_at, winner_id = room.winner_id
  where r.id = room.id;
  return room;
end;
$$;

-- What one player may see. The right answer is only there once a question is over.
create function public.show_room(room public.quiz_rooms, viewer uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  moment timestamptz := clock_timestamp();
  rules record;
begin
  select * into rules from public.room_rules();
  return jsonb_build_object(
    'code', room.code,
    'status', room.status,
    'is_host', room.host_id = viewer,
    'most_players', rules.most_players,
    'players', (
      select jsonb_agg(
        jsonb_build_object(
          'name', case when f.is_hidden then 'Player' else f.username end,
          'points', p.points,
          'is_me', p.user_id = viewer,
          'is_host', p.user_id = room.host_id,
          'is_here', p.seen_at > moment - make_interval(secs => rules.away_after),
          'has_answered', room.status = 'playing' and p.answered_number = room.number
        ) order by p.joined_at
      )
      from public.quiz_room_players as p
      join public.profiles as f on f.user_id = p.user_id
      where p.room_id = room.id
    ),
    'question', case when room.status = 'playing' then jsonb_build_object(
      'number', room.number,
      'total', cardinality(room.question_ids),
      'id', room.question_ids[room.number],
      'seconds', rules.answer_time,
      'opens_in', greatest(0, extract(epoch from room.opens_at - moment)),
      'closes_in', greatest(0, extract(epoch from room.opens_at - moment) + rules.answer_time),
      'next_in', case when room.over_at is not null then
        greatest(0, extract(epoch from room.over_at - moment) + rules.result_time) end,
      'is_over', room.over_at is not null,
      'my_choice', (
        select p.choice from public.quiz_room_players as p
        where p.room_id = room.id and p.user_id = viewer and p.answered_number = room.number
      ),
      'correct_choice', case when room.over_at is not null then (
        select k.correct_option from public.quiz_answer_key as k
        where k.question_id = room.question_ids[room.number]
      ) end,
      'winner', (
        select case when f.is_hidden then 'Player' else f.username end
        from public.profiles as f where f.user_id = room.winner_id
      ),
      'is_my_win', coalesce(room.winner_id = viewer, false)
    ) end
  );
end;
$$;

-- Checks a list of 10 different questions.
create function public.check_room_questions(questions text[])
returns void
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if (
    select count(distinct k.question_id) from public.quiz_answer_key as k
    where k.question_id = any (questions)
  ) is distinct from 10 or cardinality(questions) <> 10 then
    raise exception 'Send 10 different questions.';
  end if;
end;
$$;

-- Opens a room and puts its maker in it. Returns the code to share.
create function public.create_room(questions text[])
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  player uuid := (select auth.uid());
  letters constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  new_code text;
  new_id uuid;
begin
  if not exists (select 1 from public.profiles as p where p.user_id = player) then
    raise exception 'name_needed';
  end if;
  perform public.check_room_questions(questions);

  -- Old rooms go, and a player hosts one room at a time.
  delete from public.quiz_rooms as r
  where r.created_at < now() - interval '1 day' or (r.host_id = player and r.status <> 'playing');

  loop
    select string_agg(substr(letters, 1 + floor(random() * length(letters))::integer, 1), '')
    into new_code from generate_series(1, 6);
    insert into public.quiz_rooms (code, host_id, question_ids)
    values (new_code, player, questions)
    on conflict (code) do nothing
    returning id into new_id;
    exit when new_id is not null;
  end loop;

  insert into public.quiz_room_players (room_id, user_id) values (new_id, player);
  return new_code;
end;
$$;

-- Joins a room before its game starts. Coming back to a room you are in always works.
create function public.join_room(room_code text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  player uuid := (select auth.uid());
  room public.quiz_rooms;
  most integer := (select r.most_players from public.room_rules() as r);
begin
  if not exists (select 1 from public.profiles as p where p.user_id = player) then
    raise exception 'name_needed';
  end if;
  room := public.lock_room(room_code);

  if not exists (
    select 1 from public.quiz_room_players as p where p.room_id = room.id and p.user_id = player
  ) then
    if room.status <> 'lobby' then
      raise exception 'room_started';
    end if;
    if (select count(*) from public.quiz_room_players as p where p.room_id = room.id) >= most then
      raise exception 'room_full';
    end if;
    insert into public.quiz_room_players (room_id, user_id) values (room.id, player);
  end if;
  return public.room_state(room.code);
end;
$$;

-- The room as it is now. The app asks for it about once a second.
create function public.room_state(room_code text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  player uuid := (select auth.uid());
  room public.quiz_rooms;
begin
  room := public.lock_room(room_code);
  update public.quiz_room_players as p set seen_at = clock_timestamp()
  where p.room_id = room.id and p.user_id = player;
  if not found then
    raise exception 'not_in_room';
  end if;
  room := public.move_room_on(room);
  return public.show_room(room, player);
end;
$$;

-- The host starts the game, once there are two players.
create function public.start_room(room_code text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  player uuid := (select auth.uid());
  room public.quiz_rooms;
begin
  room := public.lock_room(room_code);
  if room.host_id is distinct from player then
    raise exception 'host_only';
  end if;
  if room.status = 'lobby' then
    if (select count(*) from public.quiz_room_players as p where p.room_id = room.id) < 2 then
      raise exception 'more_players_needed';
    end if;
    update public.quiz_rooms as r
    set status = 'playing', number = 1, over_at = null, winner_id = null,
      opens_at = clock_timestamp()
        + make_interval(secs => (select t.ready_time from public.room_rules() as t))
    where r.id = room.id;
  end if;
  return public.room_state(room_code);
end;
$$;

-- One answer for each player and question. The first right one gets 10 points and ends it.
create function public.answer_room(room_code text, question_number integer, answer integer)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  player uuid := (select auth.uid());
  room public.quiz_rooms;
  moment timestamptz;
begin
  if answer is null or answer not between 0 and 3 then
    raise exception 'Unknown answer.';
  end if;
  room := public.lock_room(room_code);
  moment := clock_timestamp(); -- after the lock, so it can't be out of date

  if room.status = 'playing' and room.number = question_number and room.over_at is null
    and moment >= room.opens_at
    and moment < room.opens_at
      + make_interval(secs => (select t.answer_time from public.room_rules() as t))
  then
    update public.quiz_room_players as p
    set answered_number = room.number, choice = answer
    where p.room_id = room.id and p.user_id = player and p.answered_number < room.number;

    if found and exists (
      select 1 from public.quiz_answer_key as k
      where k.question_id = room.question_ids[room.number] and k.correct_option = answer
    ) then
      update public.quiz_room_players as p set points = p.points + 10
      where p.room_id = room.id and p.user_id = player;
      update public.quiz_rooms as r set winner_id = player, over_at = moment
      where r.id = room.id;
    end if;
  end if;
  return public.room_state(room_code);
end;
$$;

-- The host plays again with the same people and new questions.
create function public.restart_room(room_code text, questions text[])
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  room public.quiz_rooms;
begin
  room := public.lock_room(room_code);
  if room.host_id is distinct from (select auth.uid()) then
    raise exception 'host_only';
  end if;
  if room.status = 'finished' then
    perform public.check_room_questions(questions);
    update public.quiz_rooms as r
    set status = 'lobby', question_ids = questions, number = 1, opens_at = null, over_at = null,
      winner_id = null, created_at = now()
    where r.id = room.id;
    update public.quiz_room_players as p set points = 0, answered_number = 0, choice = null
    where p.room_id = room.id;
  end if;
  return public.room_state(room_code);
end;
$$;

-- Leaves a room. An empty room is deleted, and a new host is chosen when the host leaves.
create function public.leave_room(room_code text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  room public.quiz_rooms;
begin
  room := public.lock_room(room_code);
  delete from public.quiz_room_players as p
  where p.room_id = room.id and p.user_id = (select auth.uid());
  if exists (select 1 from public.quiz_room_players as p where p.room_id = room.id) then
    perform public.move_room_on(room);
  else
    delete from public.quiz_rooms as r where r.id = room.id;
  end if;
end;
$$;

-- The helpers are only for the functions above. Signed-in players can call the rest.
revoke all on function
  public.room_rules(), public.lock_room(text), public.move_room_on(public.quiz_rooms),
  public.show_room(public.quiz_rooms, uuid), public.check_room_questions(text[])
from public, anon, authenticated;

revoke all on function
  public.create_room(text[]), public.join_room(text), public.room_state(text),
  public.start_room(text), public.answer_room(text, integer, integer),
  public.restart_room(text, text[]), public.leave_room(text)
from public, anon;

grant execute on function
  public.create_room(text[]), public.join_room(text), public.room_state(text),
  public.start_room(text), public.answer_room(text, integer, integer),
  public.restart_room(text, text[]), public.leave_room(text)
to authenticated;
