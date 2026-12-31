-- The Ramadan quiz days an admin chooses.

-- The quiz an admin chose for a Ramadan day. A day without a row uses the app's own choice.
-- year is the Hijri year. question_ids are the ids in Hallaly-questions.json.
create table public.ramadan_quiz_days (
  year smallint not null check (year between 1448 and 1600),
  day smallint not null check (day between 1 and 30),
  title text not null check (char_length(title) between 2 and 60 and title = btrim(title)),
  question_ids text[] not null
    check (cardinality(question_ids) = 10 and array_position(question_ids, null) is null),
  primary key (year, day)
);

alter table public.ramadan_quiz_days enable row level security;
revoke all on public.ramadan_quiz_days from anon, authenticated;
grant select on public.ramadan_quiz_days to anon, authenticated;
grant insert, update, delete on public.ramadan_quiz_days to authenticated;
grant select, insert, update, delete on public.ramadan_quiz_days to service_role;

create policy "Everyone reads the quiz days"
  on public.ramadan_quiz_days for select to anon, authenticated
  using (true);

create policy "Admins add quiz days"
  on public.ramadan_quiz_days for insert to authenticated
  with check ((select public.is_admin()));

create policy "Admins change quiz days"
  on public.ramadan_quiz_days for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Admins remove quiz days"
  on public.ramadan_quiz_days for delete to authenticated
  using ((select public.is_admin()));
