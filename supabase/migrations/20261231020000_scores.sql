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
