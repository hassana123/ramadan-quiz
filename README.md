# Hallaly

An Islamic quiz app for Ramadan, built with Next.js and Tailwind CSS.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Connect Supabase

1. Fill in the two values in `.env.local`. The names are in `.env.example`.
2. In Supabase, open the SQL Editor and run the whole of `supabase/reset.sql`.
3. In Supabase, go to Authentication > URL Configuration and set the Site URL to the live address. Add `http://localhost:3000/auth/callback` and the live address with `/auth/callback` to the redirect URLs. An address that isn't in the list is sent to the Site URL after signing in.
4. Restart `npm run dev`.

Without the values the app still runs, and everyone is a guest.

## The database

`supabase/reset.sql` clears Hallaly's tables and makes them again. Run the whole file in the SQL Editor.

- It deletes every username, score, deed, saved progress, chosen Ramadan day, quiz room, activity count and reminder, for good.
- It keeps the sign-in accounts, and the usernames of admins.

The file is made from `supabase/migrations`. After changing a migration, run `npm run db:reset-file`. Once real people play, don't run the reset again: write a new migration and run only that one.

If a question is added, or its right answer changes, update `quiz_answer_key` in Supabase too. Otherwise its score is wrong or isn't saved.

## Admins

An admin is a profile with the role `admin`. The app can't change roles, so nobody can make themselves an admin. Use the SQL Editor:

```sql
update public.profiles set role = 'admin' where lower(username) = lower('TheirName');
```

`/admin` has an overview, everyone's activity, the 30 quiz days, all the questions, and the players. The players include guests who have played. Admins see names and quiz points only, never emails or deeds. Its link in the menu only shows for admins.

### When the moon is sighted

The app uses the Umm al-Qura calendar. If the moon is sighted a day earlier or later, open `/admin/days`, choose the first day of Ramadan and whether it lasts 29 or 30 days, and save. It changes the quiz days, fasting, suhoor, iftar and the countdown for everyone. Phones hear of it the next time Hallaly is opened with internet.

## Activity

The app counts visits, page opens, quizzes and shares, for guests too. `/admin/activity` shows the totals.

- People are counted by a random number kept on their device. No name, account, email or address is saved with it.
- It counts that a page was opened, never what someone did there: no deeds, dhikr or Qur'an progress.
- Signed-in admins aren't counted.
- To count something new, add its name to `src/lib/activity.js` and to `record_activity` in a new migration.

## Scores

The database marks everyone's answers, and the leaderboard adds them up. Guests have a Guest badge there. Their scores belong to a random number on their device, and move to their account when they sign in. Answers that don't get through wait on the device and are sent again the same day.

A guest can start again as someone new by clearing their browser, so don't give prizes to guests.

## Prayer times and fasting

The phone works out the prayer times with the `adhan` package. The place never leaves the phone. The cities in `public/cities.json` come from the `city-timezones` package (MIT).

When someone's phone is in another time zone than their place, or far from it, the app asks whether they have travelled. It only looks at where the phone is if they already allowed that, and the answer stays on the phone.

The fasting tracker is private. It gives no points and is never on the leaderboard or the admin pages.

## Duas

Only admins see the duas until someone with knowledge has checked them: the Arabic, the transliteration, the meaning and the source. Then set `DUAS_ARE_CHECKED` to `true` in `src/lib/duas.js`.

## Without internet

After the first visit the phone saves the pages that don't need a server. "Read without internet" on the Qur'an page saves the whole Qur'an. Quizzes, the leaderboard, quiz rooms and recitation still need internet. A new page that works without internet goes in `PAGES` in `public/service-worker.js`.

After changing the files in `public/quran-text`, run `npm run quran:meanings`.

## Reminders

Until this is done, the Reminders page says they're coming soon.

1. Run `supabase/migrations/20270101060000_reminders_and_privacy.sql` in the Supabase SQL Editor.
2. Run `npm run reminders:keys` once, put the three values in Vercel, and deploy again.
3. Open `supabase/reminders-setup.sql`, put the secret in the SQL Editor's copy of it, and run it there.

The phone works out the next 30 days of reminders and sends only their times. Every minute the database hands the ones that are due to `/api/reminders`, which sends them on. iPhones only show them when Hallaly is on the home screen.

## Privacy

`/privacy` says what Hallaly keeps, and lets people delete their account. Update it when the app starts to save or send something new.

## Deeds

A signed-in person's deeds are saved in the `deeds` table, so they are there on every device. Only that person can read them. A guest's deeds stay on their device and move to their account when they sign in. A change made offline waits on the device and is sent later.

## Qur'an, memorization, tasbih and saved hadith

These are saved in the `progress` table in the same private way. Each one is split into small items, such as the pages read on one day, in `src/lib/progress.js`. If two devices change the same item, both changes count: 5 pages on one and 3 on the other make 8. Settings such as the text size and vibration stay on each device.

### Finish by Eid

`/quran/plan` shares the pages left over the days until Eid, and each day's pages over the five prayers. Missed pages are shared again, so nobody falls behind for good. The dates come from the calendar each time, so they move when an admin moves Ramadan. The sums are in `src/lib/khatm.js`.

### Listening

The Qur'an is recited one verse at a time from AlQuran Cloud, and the page follows along. The reciters, speeds and other choices are in `src/lib/listening.js`. Before adding a reciter, check that AlQuran Cloud has their files at the chosen `kbps`. In memorization a verse plays by itself when it opens, unless someone turns that off. After a refresh, phones only allow sound once the page has been tapped.

## Points and badges

Every quiz and every finished deed gives an account points, and the leaderboard shows the same total as the home page. It adds up totals only: nobody can see who did a deed. The first everyday quiz each day is in `quiz_scores` and later ones are in `extra_games`. A guest's extra games and deeds stay on their device, so they only count on the leaderboard after signing in.

The streak is the days in a row someone played any quiz. An account's days are kept in `progress`, so the streak is the same on every device. Replaying a Ramadan day is practice, because its questions are the same.

Badges come from all quiz points, never from deeds. Change them in `src/lib/badges.js`.

## Quiz rooms

Signed-in players with a name can make a room at `/rooms` and share its code. The creator chooses how many people can play, from 2 to 10. Everyone gets the same question, and the first right answer gets 10 points. Someone who leaves the page keeps their place: a banner takes them back, and lets the creator end the room or anyone else leave it. The database runs the game and decides who was first, in `20261231040000_quiz_rooms.sql`. Room points never reach the leaderboard.

## Where things are

| Path | What goes there |
|---|---|
| `src/app` | Pages only. They put components together. Colours and fonts are in `globals.css`. |
| `src/components/ui` | Small pieces used everywhere: buttons, cards, text fields |
| `src/components/layout` | Screen backgrounds and frames |
| `src/components/onboarding`, `auth`, `quiz`, `home`, `leaderboard` | Pieces for one part of the app |
| `src/assets` | Pictures used by components |
| `src/hooks` | Reusable React hooks |
| `src/services` | Everything the browser asks from Supabase or our own server |
| `src/app/api/quiz` | Sends the day's questions and checks answers, on the server |
| `src/lib` | Plain rules and helpers, with no React |
| `src/lib/quizRules.js` | Points, seconds per question and questions per quiz |
| `src/data/ramadan-questions.json` | The question numbers for each of the 30 Ramadan days |
| `src/lib/ramadanQuiz.js` | The titles of the 30 days, and when each one opens |
| `src/lib/questionTopics.js` | The moods and topics on the admin page |
| `src/app/admin` | The admin page, for choosing the quiz of each Ramadan day |
| `Hallaly-ramadan-days.md` | The same 30 days written out, for checking |
| `src/lib/supabase` | The Supabase connection |
| `src/proxy.js` | Keeps people signed in |
| `src/components/rooms` | The live quiz rooms |
| `src/lib/learnMore.js` | Turns a question's source into a link to read more |
| `src/app/not-found.js` | The page for an address that doesn't exist |
| `src/lib/strand` | Draws the 3D tasbih beads |
| `src/lib/deeds.js` | The daily deeds |
| `src/lib/prayerTimes.js` | Prayer times, Qibla, suhoor and iftar. Worked out on the phone |
| `src/lib/fasting.js` | Fasted days and the days to make up |
| `src/data/duas.json`, `src/lib/duas.js` | The duas, and the switch that opens them to everyone |
| `src/lib/quranSearch.js` | Searching the meanings of the Qur'an |
| `src/lib/reminders.js` | Which reminders there are, and what they say |
| `public/service-worker.js` | Opening without internet, and showing reminders |
| `supabase/migrations` | The database tables and access rules |
| `supabase/reset.sql` | All of them in one file, to start over |
| `Hallaly-questions.json` | The 1,001 questions the app uses |
| `Hallaly-quiz-questions.xlsx` | The master question list. Make changes here first. |

The rule: components only show things. They get behaviour from `hooks`, which use `services` and `lib`.
Components never call Supabase themselves.

While `npm run dev` is running, http://localhost:3000/components shows every shared component.

## Home page photos

The photos in `src/assets/home` are free to use without credit (CC0), except `mosque.jpg`, which came with the design.

- `crescent-night.jpg`: Sheikh Zayed Mosque, [Rawpixel](https://www.rawpixel.com/image/5923671/photo-image-moon-public-domain-free)
- `madinah.jpg`: the Green Dome, by TheHadiRahim, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Medium_shot_of_the_Green_Dome_at_The_Prophet%27s_Mosque_(Al_Masjid-e-Nabawi).jpg)
- `makkah.jpg`: Masjid al-Haram, by مريم محمد الغلبان, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Masjid_al-Haram_2022.jpg)
- `blue-mosque-inside.jpg`: Istanbul, by Mustang Joe, [Wikimedia Commons](https://commons.wikimedia.org/w/index.php?curid=157417850)
- `golden-dome.jpg`: Sultan Omar Ali Saifuddien Mosque, Brunei, by Bernard Spragg, [Wikimedia Commons](https://commons.wikimedia.org/w/index.php?curid=57836485)
- `istanbul-sunset.jpg`: Şemsi Ahmed Paşa Mosque, by Adem, [Wikimedia Commons](https://commons.wikimedia.org/w/index.php?curid=146121878)
