-- Quiz rooms: the creator chooses how many people can play, and someone who left the page can
-- find their room again. Only the creator can end a room for everyone.
-- It adds to the database and keeps every account, name and score.

alter table public.quiz_rooms
  add column most_players smallint not null default 10 check (most_players between 2 and 10),
  -- The host changes when they are away. This doesn't, unless they leave for good.
  add column created_by uuid references auth.users (id) on delete set null;
update public.quiz_rooms set created_by = host_id;
create index quiz_rooms_created_by on public.quiz_rooms (created_by);

-- The same as before, but a creator who comes back is the host again.
create or replace function public.move_room_on(room public.quiz_rooms)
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

  if not exists (
    select 1 from public.quiz_room_players as p
    where p.room_id = room.id and p.user_id = room.created_by
  ) then
    room.created_by := room.host_id; -- the creator left for good
  elsif exists (
    select 1 from public.quiz_room_players as p
    where p.room_id = room.id and p.user_id = room.created_by
      and p.seen_at > moment - make_interval(secs => rules.away_after)
  ) then
    room.host_id := room.created_by;
  end if;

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
  set host_id = room.host_id, created_by = room.created_by, status = room.status, number = room.number,
    opens_at = room.opens_at, over_at = room.over_at, winner_id = room.winner_id
  where r.id = room.id;
  return room;
end;
$$;

-- The same as before, with the room's own size and who created it.
create or replace function public.show_room(room public.quiz_rooms, viewer uuid)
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
    'is_creator', coalesce(room.created_by = viewer, false),
    'most_players', room.most_players,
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

-- Opens a room for up to this many people, with its creator in it. Returns the code to share.
drop function public.create_room(text[]);
create function public.create_room(questions text[], most integer default 10)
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
  if most is null or most not between 2 and 10 then
    raise exception 'wrong_size';
  end if;
  perform public.check_room_questions(questions);

  -- Old rooms go, and a player has one room of their own at a time.
  delete from public.quiz_rooms as r
  where r.created_at < now() - interval '1 day' or (r.created_by = player and r.status <> 'playing');

  loop
    select string_agg(substr(letters, 1 + floor(random() * length(letters))::integer, 1), '')
    into new_code from generate_series(1, 6);
    insert into public.quiz_rooms (code, host_id, created_by, most_players, question_ids)
    values (new_code, player, player, most, questions)
    on conflict (code) do nothing
    returning id into new_id;
    exit when new_id is not null;
  end loop;

  insert into public.quiz_room_players (room_id, user_id) values (new_id, player);
  return new_code;
end;
$$;

revoke all on function public.create_room(text[], integer) from public, anon;
grant execute on function public.create_room(text[], integer) to authenticated;

-- The same as before, with the room's own size.
create or replace function public.join_room(room_code text)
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
    if (select count(*) from public.quiz_room_players as p where p.room_id = room.id) >= room.most_players then
      raise exception 'room_full';
    end if;
    insert into public.quiz_room_players (room_id, user_id) values (room.id, player);
  end if;
  return public.room_state(room.code);
end;
$$;

-- The room this player is still in, for the banner that takes them back. null when there is none.
-- A game that everyone walked away from ten minutes ago is over.
create function public.my_room()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'code', r.code,
    'status', r.status,
    'is_creator', coalesce(r.created_by = (select auth.uid()), false),
    'most_players', r.most_players,
    'player_count', (select count(*) from public.quiz_room_players as p where p.room_id = r.id),
    'host', (
      select case when f.is_hidden then 'Player' else f.username end
      from public.profiles as f where f.user_id = r.host_id
    )
  )
  from public.quiz_room_players as me
  join public.quiz_rooms as r on r.id = me.room_id
  where me.user_id = (select auth.uid())
    and r.created_at > now() - interval '1 day'
    and (
      r.status = 'lobby'
      or (r.status = 'playing' and exists (
        select 1 from public.quiz_room_players as p
        where p.room_id = r.id and p.seen_at > now() - interval '10 minutes'
      ))
    )
  order by me.joined_at desc
  limit 1;
$$;

revoke all on function public.my_room() from public, anon;
grant execute on function public.my_room() to authenticated;

-- Ends a room for everyone. Only its creator can.
create function public.end_room(room_code text)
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
  if room.created_by is distinct from (select auth.uid()) then
    raise exception 'creator_only';
  end if;
  delete from public.quiz_rooms as r where r.id = room.id;
end;
$$;

revoke all on function public.end_room(text) from public, anon;
grant execute on function public.end_room(text) to authenticated;

-- Tells the app's connection about the changes straight away.
notify pgrst, 'reload schema';
