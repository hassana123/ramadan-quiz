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

-- ===== 20261231000000_profiles.sql =====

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

-- ===== 20261231010000_ramadan_quiz_days.sql =====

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

-- ===== 20261231020000_scores.sql =====

-- Real scores for the leaderboard.
-- The database works out every score itself, so a player's phone can't make up points.

-- The right option of each question, 0 to 3. Nobody can read it from the app.
-- When a question's right answer changes in Hallaly-questions.json, change it here too.
create table public.quiz_answer_key (
  question_id text primary key,
  correct_option smallint not null check (correct_option between 0 and 3)
);

alter table public.quiz_answer_key enable row level security;
revoke all on public.quiz_answer_key from anon, authenticated;

insert into public.quiz_answer_key (question_id, correct_option)
select split_part(item, ':', 1), split_part(item, ':', 2)::smallint
from regexp_split_to_table(btrim('
1.1:0 1.2:3 1.3:2 1.4:0 1.5:1 1.6:1 1.7:0 1.8:3 1.9:2 1.10:2 9.9:3 30.10:2 N004:1 N005:1
N006:0 N007:3 N008:2 N009:2 N010:1 N011:0 N012:3 N013:3 N015:1 N016:0 N161:0 N162:3 N163:2
N164:1 N165:1 N339:0 N340:3 N341:2 N342:1 N343:1 N344:0 N345:3 N541:0 N542:3 11.1:2 11.5:0
11.9:1 12.1:0 12.3:3 12.10:0 30.6:0 26.2:0 26.3:3 26.4:2 26.5:1 26.6:1 26.7:0 26.8:3 26.9:2
26.10:0 30.7:3 N001:0 N002:3 N003:2 N014:2 11.2:1 N027:0 N028:3 N168:2 N169:2 N170:1 N171:0
N172:3 N362:2 N557:0 N558:3 N559:2 N560:1 N561:1 11.4:1 11.6:3 11.13:3 12.15:2 N017:0 N018:3
N019:2 N020:1 N021:1 N022:0 N023:3 N024:2 N025:2 N026:1 N029:3 N173:3 N174:2 N175:1 N176:0
N177:0 N178:3 N179:2 N180:1 N181:1 N182:0 N183:3 N184:2 N185:2 N346:2 N347:2 N348:1 N349:0
N350:3 N351:3 N352:2 N353:1 N354:0 N355:0 N356:3 N357:2 N358:1 N359:1 N360:0 N361:3 N543:2
N544:1 N545:1 N546:0 N547:3 N548:2 N549:2 N550:1 N551:0 N552:3 N553:3 N554:2 N555:1 N556:0
11.7:2 12.13:2 N030:2 N366:3 N564:2 11.10:0 11.8:2 11.11:3 11.14:2 11.15:1 12.9:1 12.11:3
12.12:2 N031:1 N032:0 N033:0 N166:0 N167:3 N363:2 N364:1 N365:0 N562:0 N563:3 12.2:0 12.5:2
12.7:1 12.8:1 N186:1 N187:0 N367:3 N368:2 N369:1 N370:0 N565:2 N566:1 N567:0 N568:3 N569:3
8.1:0 30.9:3 9.7:3 30.3:1 30.4:0 30.5:3 30.8:2 29.6:0 28.1:1 28.2:0 28.4:0 28.5:3 28.6:2
28.7:1 28.8:2 28.9:1 28.10:0 N034:0 N035:3 N036:2 N037:1 N038:1 N039:0 N050:0 N051:3 N052:2
N053:1 N055:0 N056:3 N057:2 N058:2 N059:1 N060:0 N061:3 N062:3 N063:2 N064:1 N065:0 N189:2
N190:2 N191:1 N192:0 N193:3 N194:3 N195:2 N196:1 N197:0 N198:0 N199:3 N200:2 N201:1 N202:1
N203:0 N204:3 N205:2 N206:2 N207:1 N208:0 N371:0 N372:0 N373:3 N374:2 N375:1 N376:1 N377:0
N378:3 N379:2 N380:2 N381:1 N382:0 N383:3 N384:3 N385:2 N386:1 N387:0 N388:0 N570:0 N571:3
N572:2 N573:1 N574:1 N575:0 N576:3 N577:2 N578:2 N579:1 N580:0 N581:3 N582:3 N583:2 N584:1
N585:0 N586:0 N587:3 N588:2 N589:1 N590:1 N591:0 N040:3 N041:2 N042:2 N043:1 N044:0 N045:3
N054:1 N209:3 N210:3 N211:2 N212:1 N213:0 N214:0 N215:3 N216:2 N389:3 N390:2 N391:1 N392:1
N393:0 N394:3 N592:3 N593:2 N594:2 N595:1 N596:0 N046:3 N047:2 N048:1 N049:0 N188:0 N395:2
N396:2 N597:3 N598:3 N599:2 N600:1 N601:0 10.10:2 30.1:1 N066:3 N067:2 N071:3 N072:2 N075:0
N081:0 N082:3 N242:1 N243:0 N244:3 N245:2 N246:2 N247:1 N248:0 N249:3 N250:3 N251:2 N418:0
N419:3 N420:2 N421:2 N422:1 N423:0 N424:3 N425:3 N426:2 N427:1 N428:0 N617:3 N618:2 N619:1
N620:0 N621:0 N622:3 N623:2 N068:1 N069:1 N070:0 N073:2 N074:1 N076:3 N077:3 N078:2 N079:1
N080:0 N083:2 N084:1 N225:1 N226:1 N227:0 N228:3 N229:2 N230:2 N231:1 N232:0 N233:3 N234:3
N235:2 N236:1 N237:0 N238:0 N239:3 N240:2 N241:1 N397:0 N398:3 N399:2 N400:1 N401:1 N402:0
N403:3 N404:2 N405:2 N406:1 N407:0 N408:3 N409:3 N410:2 N411:1 N412:0 N413:0 N414:3 N415:2
N416:1 N417:1 N602:2 N603:1 N604:0 N605:0 N606:3 N607:2 N608:1 N609:1 N610:0 N611:3 N612:2
N613:2 N614:1 N615:0 N616:3 N085:1 N217:3 N218:3 N219:2 N220:1 N221:0 N222:0 N223:3 N224:2
N429:0 N430:3 N431:2 N432:1 N433:1 N434:0 N435:3 N624:1 N625:1 N626:0 N627:3 N628:2 N629:2
N252:1 N253:0 N436:2 N437:2 N438:1 N630:1 N254:0 N255:3 N256:2 N257:1 N258:1 N439:0 N440:3
N441:3 N442:2 N443:1 N631:0 N632:3 N633:3 N634:2 N635:1 N636:0 N259:0 N260:3 N261:2 N262:2
N263:1 N444:0 N445:0 N446:3 N447:2 N448:1 N637:0 N638:3 N639:2 N640:1 N641:1 N089:2 N462:3
N463:2 N652:0 7.1:2 7.2:1 7.4:0 7.5:0 7.6:3 7.7:3 7.8:3 7.9:2 7.10:1 8.2:0 8.3:3 8.4:2 8.5:1
8.7:1 8.8:0 8.9:3 8.10:2 9.2:2 9.3:1 9.4:0 10.3:2 10.4:1 10.5:3 10.6:0 10.7:0 10.8:3 13.1:1
13.10:0 13.12:3 15.12:1 27.1:0 27.2:2 27.3:1 27.5:0 27.6:3 27.7:3 27.8:3 27.9:2 27.10:2
16.4:3 N086:0 N087:3 N088:2 N090:1 N091:0 N099:2 N100:1 N275:0 N282:0 N648:3 N649:3 N650:2
N092:3 N093:3 N273:1 N274:1 N646:1 N647:0 N094:2 N276:3 N095:1 N096:0 N097:0 N098:3 N264:0
N265:3 N266:3 N267:2 N268:1 N269:0 N270:0 N271:3 N272:2 N449:1 N450:0 N451:3 N452:2 N453:2
N454:1 N455:0 N456:3 N457:3 N458:2 N642:0 N643:3 N644:2 N645:2 N101:1 N102:0 N465:1 N466:0
N277:2 N278:2 N279:1 N280:0 N281:3 N467:3 N468:2 N469:2 N653:0 N654:3 N655:2 N656:1 N657:1
N459:1 N460:0 N461:0 N651:1 N464:1 9.5:3 10.2:3 13.2:0 13.3:3 13.4:1 13.5:3 13.6:2 13.7:1
13.8:0 13.13:2 13.14:1 13.15:1 14.3:0 14.4:0 14.5:3 14.6:2 14.7:2 14.8:1 14.9:0 14.10:3
14.11:3 14.13:1 14.14:0 14.15:0 15.1:3 15.2:2 15.3:1 15.4:1 15.5:0 15.7:3 15.9:2 15.11:2
15.13:1 N103:3 N284:2 N473:3 N658:0 N104:2 N105:2 N106:1 N107:0 N659:3 N108:3 N109:3 N110:2
N283:3 N285:1 N286:0 N287:0 N288:3 N289:2 N290:1 N291:1 N292:3 N293:2 N294:2 N470:1 N471:0
N472:3 N474:2 N475:1 N476:0 N477:0 N478:3 N479:2 N480:1 N481:1 N482:0 N483:3 N660:2 N661:2
N662:1 N663:0 N664:3 N665:3 N666:2 14.12:2 8.6:2 19.1:1 19.2:1 19.3:0 19.4:3 19.5:2 19.6:2
19.7:1 19.8:0 19.9:1 19.10:3 19.11:3 19.12:2 19.13:1 19.14:1 19.15:0 N111:1 N112:0 N113:0
N114:3 N115:2 N493:0 N494:3 N670:3 N116:1 N669:0 N117:1 N668:0 N118:0 N496:1 N119:3 N120:2
N296:0 N297:3 N298:3 N299:2 N488:3 N489:3 N295:1 N487:0 N300:1 N301:0 N497:1 N498:0 N499:3
N671:2 N672:1 N673:1 N674:0 N675:3 N484:2 N485:2 N486:1 N490:2 N491:1 N492:0 N495:2 N667:1
N676:2 2.1:1 2.2:0 2.3:3 2.4:3 2.5:2 2.6:1 2.7:0 2.8:0 2.10:3 3.1:2 3.2:1 3.3:1 3.4:0 3.5:3
3.6:2 3.7:1 16.5:3 16.14:3 N302:0 N677:2 29.10:3 3.8:0 3.9:3 3.10:2 4.1:1 4.2:1 4.3:0 4.4:3
4.5:2 4.6:2 4.7:1 4.8:0 4.9:3 17.3:0 17.7:3 17.8:2 17.9:1 17.10:1 N303:3 N304:2 N508:0
N509:0 N678:1 16.1:0 29.7:0 N121:2 N122:1 N123:0 N511:2 N679:0 N124:3 N125:3 N126:2 N510:3
N680:3 5.1:3 5.2:2 5.3:1 5.4:0 5.5:0 5.6:3 5.7:2 5.8:1 5.9:1 5.10:0 16.6:2 16.12:0 18.1:3
18.3:0 18.6:1 18.7:3 18.8:2 18.9:2 18.10:1 N150:0 N138:1 N129:0 N683:1 N139:0 6.1:3 6.2:2
6.3:2 6.4:1 6.5:0 6.6:3 6.7:3 6.8:2 6.9:1 6.10:0 20.3:0 20.6:1 20.8:3 20.9:3 20.10:2 21.3:1
21.4:0 21.6:0 21.8:3 21.9:2 21.10:1 N308:3 N309:2 N310:2 N311:1 N515:3 N516:2 N684:0 N685:0
N686:3 N127:1 N128:0 N700:0 N130:3 N131:2 N520:3 N132:1 N133:1 N134:0 N135:3 N695:0 N696:3
22.1:1 22.2:0 22.3:3 22.4:2 22.5:2 22.6:1 22.7:0 22.8:3 22.9:3 22.10:2 23.1:1 23.2:0 23.3:0
23.4:3 23.5:2 23.6:1 23.7:1 23.8:0 23.9:3 23.10:2 N142:2 N143:1 N144:0 N145:0 N146:3 N312:0
N313:3 N314:3 N315:2 N316:1 N317:0 N500:2 N501:2 N502:1 N503:0 N504:3 N505:3 N506:2 N687:2
N688:1 N689:1 N690:0 N691:3 N140:3 N141:3 N323:3 24.1:2 24.2:1 24.3:0 24.4:3 N518:1 24.5:3
24.6:2 24.7:1 24.8:0 24.9:0 24.10:3 N147:2 N318:0 N319:3 N519:0 N694:1 N137:2 N320:2 N697:3
N136:2 N698:2 25.2:0 25.3:2 25.4:1 25.5:1 25.6:0 25.7:3 25.8:2 25.9:2 25.10:1 N148:1 N149:1
N321:1 N322:1 N521:3 N522:2 N699:1 16.10:2 16.11:1 16.13:0 16.15:2 N305:1 N306:1 N307:0
N512:1 N513:1 N514:0 N681:3 N682:2 N507:1 N517:2 N523:1 N692:2 N693:2 29.1:3 29.2:2 29.3:2
29.4:1 29.5:1 29.8:3 30.2:2 N151:3 N152:2 N153:2 N324:1 N533:2 N534:1 N535:1 N154:1 N155:0
N158:2 N159:1 N160:0 N325:1 N326:0 N327:3 N536:0 N537:3 N538:2 N539:2 N540:1 N701:0 N702:3
N703:2 N704:1 N705:1 N156:3 N157:3 N328:2 N329:2 N330:1 N331:0 N332:3 N333:3 N334:2 N529:1
N530:0 N531:0 N532:3 N706:0 N707:3 N708:2 N709:2 N710:1 N711:0 N712:3 N335:1 N336:0 N337:0
N338:3 N713:3 N714:2 N715:1 N716:0 N524:1 N525:0 N526:3 N527:3 N528:2
', E' \r\n'), '\s+') as item;

-- The first day of each Ramadan, from the Umm al-Qura calendar that the app uses.
create table public.ramadan_seasons (
  year smallint primary key,
  starts_on date not null unique
);

alter table public.ramadan_seasons enable row level security;
revoke all on public.ramadan_seasons from anon, authenticated;

insert into public.ramadan_seasons (year, starts_on) values
  (1448, '2027-02-08'),
  (1449, '2028-01-28'),
  (1450, '2029-01-16'),
  (1451, '2030-01-05'),
  (1452, '2030-12-26'),
  (1453, '2031-12-16'),
  (1454, '2032-12-04'),
  (1455, '2033-11-23'),
  (1456, '2034-11-12'),
  (1457, '2035-11-01');

-- One row for each player and quiz. Only the first answer to a question counts, and only the
-- first 10 questions, so playing again never changes a score.
create table public.quiz_scores (
  user_id uuid not null references auth.users (id) on delete cascade,
  quiz text not null check (quiz in ('normal', 'ramadan')),
  -- A normal quiz: the day it was played. A Ramadan quiz: the day it opened.
  quiz_date date not null,
  -- The player's own date when they began.
  played_on date not null,
  question_ids text[] not null default '{}' check (cardinality(question_ids) <= 10),
  correct_count smallint not null default 0 check (correct_count between 0 and 10),
  primary key (user_id, quiz, quiz_date)
);

create index quiz_scores_played_on on public.quiz_scores (played_on);

-- Players read their own scores. They can only add to them through save_answers.
alter table public.quiz_scores enable row level security;
revoke all on public.quiz_scores from anon, authenticated;
grant select on public.quiz_scores to authenticated;
grant select, insert, update, delete on public.quiz_scores to service_role;

create policy "People read their own scores"
  on public.quiz_scores for select to authenticated
  using ((select auth.uid()) = user_id);

-- Whether it is this date somewhere in the world right now.
create function public.is_today_somewhere(day date)
returns boolean
language sql
stable
set search_path = ''
as $$
  select day between ((now() at time zone 'utc') - interval '12 hours')::date
    and ((now() at time zone 'utc') + interval '14 hours')::date;
$$;

revoke all on function public.is_today_somewhere(date) from public, anon, authenticated;

-- Saves the answers of a quiz so far. Sending the same answers again changes nothing.
-- choices are 0 to 3, or null when the time ran out.
create function public.save_answers(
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
  right_option smallint;
begin
  if player is null then
    raise exception 'Sign in to save a score.';
  end if;
  if today is null or not public.is_today_somewhere(today) then
    raise exception 'That date is not today.';
  end if;
  if cardinality(questions) not between 1 and 10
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

  insert into public.quiz_scores (user_id, quiz, quiz_date, played_on)
  values (player, quiz_kind, quiz_day, today)
  on conflict do nothing;

  -- Locks the row, so two devices can't add answers at the same moment.
  select * into score from public.quiz_scores as q
  where q.user_id = player and q.quiz = quiz_kind and q.quiz_date = quiz_day
  for update;

  for i in 1 .. cardinality(questions) loop
    exit when cardinality(score.question_ids) >= 10;
    continue when questions[i] = any (score.question_ids);

    select k.correct_option into right_option
    from public.quiz_answer_key as k where k.question_id = questions[i];
    if not found then
      raise exception 'Unknown question.';
    end if;

    score.question_ids := score.question_ids || questions[i];
    if choices[i] = right_option then
      score.correct_count := score.correct_count + 1;
    end if;
  end loop;

  update public.quiz_scores as q
  set question_ids = score.question_ids, correct_count = score.correct_count
  where q.user_id = player and q.quiz = quiz_kind and q.quiz_date = quiz_day;

  return query select cardinality(score.question_ids), score.correct_count::integer;
end;
$$;

revoke all on function public.save_answers(text, date, date, text[], smallint[]) from public, anon;
grant execute on function public.save_answers(text, date, date, text[], smallint[]) to authenticated;

-- The leaderboard. Each right answer is worth 10 points, and equal points share a place.
-- period: 'week' (Monday to Sunday) or 'ramadan'. today: the date where the viewer is.
-- Gives the first 100 players, and the viewer wherever they are.
create function public.get_leaderboard(period text default 'week', today date default null)
returns table (place integer, username text, points integer, is_me boolean)
language sql
stable
security definer
set search_path = ''
as $$
  with viewer as (
    select case
      when public.is_today_somewhere(today) then today
      else (now() at time zone 'utc')::date
    end as day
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
    select q.user_id, sum(q.correct_count)::integer * 10 as points
    from public.quiz_scores as q
    join dates as d on q.played_on between d.first_day and d.last_day
    group by q.user_id
    having sum(q.correct_count) > 0
  ),
  ranked as (
    select
      rank() over (order by t.points desc)::integer as place,
      row_number() over (order by t.points desc, p.username) as position,
      p.username,
      t.points,
      coalesce(t.user_id = (select auth.uid()), false) as is_me
    from totals as t
    join public.profiles as p on p.user_id = t.user_id
    where p.on_leaderboard and not p.is_hidden
  )
  select r.place, r.username, r.points, r.is_me
  from ranked as r
  where r.position <= 100 or r.is_me
  order by r.position;
$$;

revoke all on function public.get_leaderboard(text, date) from public;
grant execute on function public.get_leaderboard(text, date) to anon, authenticated, service_role;

-- ===== 20261231030000_admin_dashboard.sql =====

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

-- ===== 20261231040000_quiz_rooms.sql =====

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

-- ===== 20270101000000_guests_and_activity.sql =====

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

-- ===== 20270101010000_extra_games.sql =====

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

-- ===== 20270101020000_deeds.sql =====

-- Daily deeds, saved with the account so they are there on every device.
-- It adds to the database and keeps every account, name and score.

-- One row for each day. Deeds are private: only the person can read them, and no admin page or
-- leaderboard uses them.
create table public.deeds (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  day date not null,
  -- The idea they chose, from src/lib/deeds.js. null when it was never written down.
  deed_id text check (char_length(deed_id) between 1 and 40),
  is_done boolean not null default false,
  primary key (user_id, day),
  check (day between date '2026-12-01' and date '2100-01-01')
);

alter table public.deeds enable row level security;

revoke all on public.deeds from public, anon, authenticated;
grant select, insert, update on public.deeds to authenticated;

create policy "People read their own deeds"
  on public.deeds for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "People save their own deeds"
  on public.deeds for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "People change their own deeds"
  on public.deeds for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Tells the app's connection about the new table straight away.
notify pgrst, 'reload schema';

-- ===== 20270101030000_progress.sql =====

-- Qur'an reading, memorization, tasbih and saved hadith, kept with the account so they are
-- there on every device.
-- It adds to the database and keeps every account, name and score.

-- One small row for each thing saved, such as the pages read on one day. The app decides what
-- each row means: see src/lib/progress.js. It is private: only the person can read it, and no
-- admin page or leaderboard uses it.
create table public.progress (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null
    check (kind in ('quran', 'memorization', 'dhikr', 'dhikr-today', 'hadith')),
  item text not null check (char_length(item) between 1 and 80),
  -- null when the person removed it.
  value jsonb check (pg_column_size(value) < 16000),
  primary key (user_id, kind, item)
);

alter table public.progress enable row level security;

revoke all on public.progress from public, anon, authenticated;
grant select, insert, update on public.progress to authenticated;

create policy "People read their own progress"
  on public.progress for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "People save their own progress"
  on public.progress for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "People change their own progress"
  on public.progress for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Tells the app's connection about the new table straight away.
notify pgrst, 'reload schema';

-- ===== 20270101040000_total_points.sql =====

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

-- ===== 20270101050000_room_size_and_return.sql =====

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

-- ===== 20270101060000_reminders_and_privacy.sql =====

-- Fasting, saved verses and saved duas follow an account. People can delete their account, or what
-- a guest left here. Phones can ask for reminders.
-- It adds to the database and keeps every account, name and score.

-- ----- Saved progress -----

-- Private, like the rest: only its owner can read it, and it never counts for points.
alter table public.progress drop constraint progress_kind_check;
alter table public.progress add constraint progress_kind_check
  check (kind in (
    'quran', 'memorization', 'dhikr', 'dhikr-today', 'hadith', 'quiz-days',
    'fasting', 'bookmarks', 'duas'
  ));

-- ----- Deleting -----

-- Deletes the account of whoever is signed in. Their name, scores, deeds and saved progress go
-- with it, because those tables delete along with auth.users. It can't be undone.
create function public.delete_my_account()
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  room_code text;
begin
  if me is null then
    raise exception 'Sign in first.';
  end if;
  -- Leaves first, so the other players keep their room and get a new host.
  for room_code in
    select r.code from public.quiz_rooms as r
    join public.quiz_room_players as p on p.room_id = r.id
    where p.user_id = me
  loop
    perform public.leave_room(room_code);
  end loop;
  delete from auth.users as u where u.id = me;
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- ----- Reminders -----

-- A phone that asked for reminders. It isn't linked to an account, a name or a place.
create table public.reminder_devices (
  id uuid primary key default gen_random_uuid(),
  -- Where the phone's maker takes messages for it. Only the real ones, so nobody can make our
  -- server send something to another address.
  endpoint text not null unique check (
    char_length(endpoint) <= 1000 and endpoint ~ (
      '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|'
      || '[a-z0-9-]+\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)/'
    )
  ),
  -- The phone's own keys, so that only it can read the message.
  p256dh text not null check (char_length(p256dh) between 40 and 200),
  auth text not null check (char_length(auth) between 10 and 100),
  saved_at timestamptz not null default now()
);

-- When to remind it. The phone works these out, and sends new ones when the app is opened.
create table public.reminder_times (
  device_id uuid not null references public.reminder_devices (id) on delete cascade,
  kind text not null check (kind in (
    'fajr', 'dhuhr', 'asr', 'maghrib', 'isha', 'suhoor', 'iftar', 'quiz', 'quran'
  )),
  due_at timestamptz not null,
  primary key (device_id, kind, due_at)
);

create index reminder_times_due_at on public.reminder_times (due_at);

-- No policies: the app only reaches these through the functions below.
alter table public.reminder_devices enable row level security;
alter table public.reminder_times enable row level security;
revoke all on public.reminder_devices, public.reminder_times from public, anon, authenticated;

-- Saves a phone with its next reminders, in place of the ones before.
-- reminders: [{ "kind": "fajr", "at": "2027-02-08T04:41:00Z" }]
create function public.save_reminders(endpoint text, p256dh text, auth text, reminders jsonb)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  device uuid;
begin
  if jsonb_typeof(reminders) is distinct from 'array' or jsonb_array_length(reminders) > 400 then
    raise exception 'Too many reminders.';
  end if;
  insert into public.reminder_devices as d (endpoint, p256dh, auth)
  values (save_reminders.endpoint, save_reminders.p256dh, save_reminders.auth)
  on conflict on constraint reminder_devices_endpoint_key
  do update set p256dh = excluded.p256dh, auth = excluded.auth, saved_at = now()
  returning d.id into device;

  delete from public.reminder_times as t where t.device_id = device;
  insert into public.reminder_times (device_id, kind, due_at)
  select device, r.kind, r.at
  from jsonb_to_recordset(reminders) as r (kind text, at timestamptz)
  where r.at > now() and r.at < now() + interval '40 days'
  on conflict do nothing;
end;
$$;

-- Forgets a phone and its reminders. Only the phone itself knows its endpoint.
create function public.remove_reminders(endpoint text)
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  delete from public.reminder_devices as d where d.endpoint = remove_reminders.endpoint;
$$;

revoke all on function public.save_reminders(text, text, text, jsonb) from public;
revoke all on function public.remove_reminders(text) from public;
grant execute on function public.save_reminders(text, text, text, jsonb) to anon, authenticated;
grant execute on function public.remove_reminders(text) to anon, authenticated;

-- Hands the reminders that are due to Hallaly's server, which sends them to the phones.
-- It runs every minute once supabase/reminders-setup.sql has been run. Until then nothing is sent.
create function public.send_due_reminders()
returns integer
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  site text;
  secret text;
  batch jsonb;
  sent integer := 0;
begin
  if not exists (select 1 from public.reminder_times as t where t.due_at <= now()) then
    return 0;
  end if;
  select s.decrypted_secret into site from vault.decrypted_secrets as s where s.name = 'hallaly_site';
  select s.decrypted_secret into secret from vault.decrypted_secrets as s where s.name = 'hallaly_reminders';
  if site is null or secret is null then
    raise exception 'Run supabase/reminders-setup.sql first.';
  end if;

  for batch in
    with due as (
      delete from public.reminder_times as t where t.due_at <= now()
      returning t.device_id, t.kind, t.due_at
    ),
    numbered as (
      select d.endpoint, d.p256dh, d.auth, due.kind,
        (row_number() over () - 1) / 100 as part
      from due join public.reminder_devices as d on d.id = due.device_id
      -- A reminder that is very late is worse than none.
      where due.due_at > now() - interval '10 minutes'
    )
    select jsonb_agg(jsonb_build_object(
      'endpoint', n.endpoint, 'p256dh', n.p256dh, 'auth', n.auth, 'kind', n.kind
    ))
    from numbered as n
    group by n.part
  loop
    perform net.http_post(
      url := site || '/api/reminders',
      body := jsonb_build_object('reminders', batch),
      headers := jsonb_build_object(
        'Content-Type', 'application/json', 'Authorization', 'Bearer ' || secret
      ),
      timeout_milliseconds := 20000
    );
    sent := sent + jsonb_array_length(batch);
  end loop;
  -- Phones that haven't opened Hallaly for two months are forgotten.
  delete from public.reminder_devices as d where d.saved_at < now() - interval '60 days';
  return sent;
end;
$$;

revoke all on function public.send_due_reminders() from public, anon, authenticated;

-- ----- What a guest left here -----

-- Deletes a guest with their scores, and the visits counted for this device. Both are random
-- numbers that only the device itself knows.
create function public.forget_device(guest uuid default null, device uuid default null)
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  delete from public.guest_players as g where g.id = forget_device.guest;
  delete from public.app_activity as a where a.device_id = forget_device.device;
$$;

revoke all on function public.forget_device(uuid, uuid) from public;
grant execute on function public.forget_device(uuid, uuid) to anon, authenticated;

-- Tells the app's connection about the changes straight away.
notify pgrst, 'reload schema';

-- ===== 20270102000000_moon_dates.sql =====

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

-- The admins come back with their usernames.
insert into public.profiles (user_id, username, role)
select user_id, username, 'admin' from kept_admins;

commit;

-- Tells the app's connection about the new tables straight away.
notify pgrst, 'reload schema';

-- Who is an admin now.
select username, role from public.profiles;
