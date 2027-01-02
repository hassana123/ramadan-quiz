-- HALLALY: CLEAR THE DATABASE AND START OVER
-- Made by "npm run db:reset-file" from supabase/reset-start.sql and supabase/migrations.
-- Run the whole file in the Supabase SQL Editor. It can be run again at any time.
--
-- It permanently deletes every username, score, deed, saved progress, chosen Ramadan
-- day, quiz room, activity count and reminder.
-- It keeps the sign-in accounts. It also keeps the usernames of admins, so you stay an admin.

begin;

-- Remembers the admins, from the old admins table or from the role on their profile.
create temporary table kept_admins (user_id uuid primary key, username text) on commit drop;
do $$
begin
  if to_regclass('public.admins') is not null then
    insert into kept_admins
    select a.user_id, p.username from public.admins as a
    join public.profiles as p on p.user_id = a.user_id;
  elsif exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'profiles' and column_name = 'role'
  ) then
    insert into kept_admins
    select p.user_id, p.username from public.profiles as p where p.role = 'admin';
  end if;
end;
$$;

-- Deletes Hallaly's own tables and functions, and nothing else.
drop view if exists public.all_points, public.all_scores, public.all_players;
drop table if exists
  public.reminder_times, public.reminder_devices, public.progress, public.deeds, public.extra_games, public.app_activity, public.guest_scores, public.guest_players,
  public.quiz_room_players, public.quiz_rooms, public.quiz_scores, public.ramadan_seasons,
  public.quiz_answer_key, public.ramadan_quiz_days, public.admins, public.demo_players,
  public.profiles
cascade;
do $$
declare
  item record;
begin
  for item in
    select p.oid::regprocedure as name from pg_proc as p
    where p.pronamespace = 'public'::regnamespace and p.proname in (
      'is_admin', 'free_usernames', 'is_today_somewhere', 'save_answers', 'get_leaderboard',
      'require_admin', 'admin_set_ramadan', 'admin_overview', 'admin_day_results', 'admin_players', 'admin_set_hidden',
      'room_rules', 'lock_room', 'move_room_on', 'show_room', 'check_room_questions',
      'create_room', 'join_room', 'room_state', 'start_room', 'answer_room', 'restart_room',
      'leave_room', 'my_room', 'end_room', 'record_activity', 'admin_activity',
      'check_quiz', 'mark_answers', 'clean_guest_name', 'save_guest_answers', 'rename_guest',
      'claim_guest', 'save_extra_game', 'my_extra_games',
      'delete_my_account', 'forget_device', 'save_reminders', 'remove_reminders', 'send_due_reminders'
    )
  loop
    execute 'drop function ' || item.name || ' cascade';
  end loop;
end;
$$;
