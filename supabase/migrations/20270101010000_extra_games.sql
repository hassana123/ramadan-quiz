-- Everyday quizzes played after the first one each day. They add to a player's own points,
-- and so to their badges, but never to the leaderboard.
-- It adds to the database and keeps every account, name and score.

create table public.extra_games (
  user_id uuid not null references auth.users (id) on delete cascade,
  -- Made on the player's device, so a game that is sent twice counts once.
  game_id uuid not null,
  played_on date not null,
  correct_count smallint not null check (correct_count between 0 and 10),
  primary key (user_id, game_id)
);

create index extra_games_day on public.extra_games (user_id, played_on);

-- No policies: the app only reaches it through the functions below.
alter table public.extra_games enable row level security;
revoke all on public.extra_games from public, anon, authenticated;

-- Marks one game and saves it. Gives the right answers in all of that day's extra games.
-- played_on can be an older day, because a guest's games come along when they sign in.
create function public.save_extra_game(
  game uuid, played_on date, questions text[], choices smallint[]
)
returns integer
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  player uuid := (select auth.uid());
  right_answers smallint;
begin
  if player is null then
    raise exception 'Sign in to save a score.';
  end if;
  if game is null then
    raise exception 'A game needs a number.';
  end if;
  if save_extra_game.played_on is null
    or save_extra_game.played_on < date '2026-12-01'
    or save_extra_game.played_on > ((now() at time zone 'utc') + interval '14 hours')::date then
    raise exception 'That date is not right.';
  end if;
  if coalesce(cardinality(questions), 0) not between 1 and 10
    or cardinality(questions) is distinct from cardinality(choices) then
    raise exception 'Send 1 to 10 answers.';
  end if;

  select m.correct into right_answers
  from public.mark_answers(questions, choices, '{}'::text[], 0::smallint) as m;

  -- 100 games a day is more than anyone plays. Later ones are left out.
  insert into public.extra_games (user_id, game_id, played_on, correct_count)
  select player, game, save_extra_game.played_on, right_answers
  where (
    select count(*) from public.extra_games as e
    where e.user_id = player and e.played_on = save_extra_game.played_on
  ) < 100
  on conflict do nothing;

  return (
    select coalesce(sum(e.correct_count), 0)::integer from public.extra_games as e
    where e.user_id = player and e.played_on = save_extra_game.played_on
  );
end;
$$;

revoke all on function public.save_extra_game(uuid, date, text[], smallint[]) from public, anon;
grant execute on function public.save_extra_game(uuid, date, text[], smallint[]) to authenticated;

-- This player's extra games: { "2027-01-08": right answers }
create function public.my_extra_games()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_object_agg(d.played_on, d.correct), '{}'::jsonb)
  from (
    select e.played_on, sum(e.correct_count) as correct
    from public.extra_games as e
    where e.user_id = (select auth.uid())
    group by e.played_on
  ) as d;
$$;

revoke all on function public.my_extra_games() from public, anon;
grant execute on function public.my_extra_games() to authenticated;

notify pgrst, 'reload schema';
