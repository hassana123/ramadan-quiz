-- Lets admins move Ramadan by a day when the moon is sighted earlier or later, and say whether it
-- lasts 29 or 30 days. Everyone's app reads these dates.
-- It adds to the database and keeps every account, name and score.

alter table public.ramadan_seasons
  add column usual_start date, -- from the Umm al-Qura calendar, before an admin moved it
  add column days smallint check (days in (29, 30)); -- null: as many as that calendar says

update public.ramadan_seasons set usual_start = starts_on where usual_start is null;

alter table public.ramadan_seasons
  alter column usual_start set not null,
  add constraint ramadan_seasons_one_day check (abs(starts_on - usual_start) <= 1);

-- The dates are for everyone. Only admin_set_ramadan below changes them.
grant select on public.ramadan_seasons to anon, authenticated;

create policy "Everyone reads the Ramadan dates"
  on public.ramadan_seasons for select to anon, authenticated
  using (true);

-- Sets the first day of a Ramadan, and how long it lasts. season is the Hijri year.
-- Quizzes that were played already move along, so day 1 stays day 1.
create function public.admin_set_ramadan(season smallint, first_day date, length smallint)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  old_start date;
  shift integer;
begin
  perform public.require_admin();
  select s.starts_on into old_start from public.ramadan_seasons as s
  where s.year = season for update;
  if not found then
    raise exception 'Unknown Ramadan.';
  end if;

  shift := first_day - old_start;
  if shift <> 0 then
    -- Far away first, because a player can't have two quizzes on one date, even for a moment.
    update public.quiz_scores as q set quiz_date = q.quiz_date + 100000
    where q.quiz = 'ramadan' and q.quiz_date between old_start and old_start + 29;
    update public.quiz_scores as q set quiz_date = q.quiz_date - 100000 + shift
    where q.quiz = 'ramadan' and q.quiz_date > old_start + 50000;
    update public.guest_scores as g set quiz_date = g.quiz_date + 100000
    where g.quiz = 'ramadan' and g.quiz_date between old_start and old_start + 29;
    update public.guest_scores as g set quiz_date = g.quiz_date - 100000 + shift
    where g.quiz = 'ramadan' and g.quiz_date > old_start + 50000;
  end if;

  update public.ramadan_seasons as s
  set starts_on = first_day, days = admin_set_ramadan.length
  where s.year = season;
end;
$$;

revoke all on function public.admin_set_ramadan(smallint, date, smallint) from public, anon;
grant execute on function public.admin_set_ramadan(smallint, date, smallint) to authenticated;

-- Tells the app's connection about the changes straight away.
notify pgrst, 'reload schema';
