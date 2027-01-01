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

- It deletes every username, score, deed, saved progress, chosen Ramadan day, quiz room and activity count, for good.
- It keeps the sign-in accounts, and the usernames of admins.

The file is made from `supabase/migrations`. After changing a migration, run `npm run db:reset-file`. Once real people play, don't run the reset again: write a new migration and run only that one.

If a question is added, or its right answer changes, update `quiz_answer_key` in Supabase too. Otherwise its score is wrong or isn't saved.

## Admins

An admin is a profile with the role `admin`. The app can't change roles, so nobody can make themselves an admin. Use the SQL Editor:

```sql
update public.profiles set role = 'admin' where lower(username) = lower('TheirName');
```

`/admin` has an overview, everyone's activity, the 30 quiz days, all the questions, and the players. The players include guests who have played. Admins see names and quiz points only, never emails or deeds. Its link in the menu only shows for admins.

## Activity

The app counts visits, page opens, quizzes and shares, for guests too. `/admin/activity` shows the totals.

- People are counted by a random number kept on their device. No name, account, email or address is saved with it.
- It counts that a page was opened, never what someone did there: no deeds, dhikr or Qur'an progress.
- Signed-in admins aren't counted.
- To count something new, add its name to `src/lib/activity.js` and to `record_activity` in a new migration.

## Scores

The database marks everyone's answers, and the leaderboard adds them up. Guests have a Guest badge there. Their scores belong to a random number on their device, and move to their account when they sign in. Answers that don't get through wait on the device and are sent again the same day.

A guest can start again as someone new by clearing their browser, so don't give prizes to guests.

## Deeds

A signed-in person's deeds are saved in the `deeds` table, so they are there on every device. Only that person can read them. A guest's deeds stay on their device and move to their account when they sign in. A change made offline waits on the device and is sent later.

## Qur'an, memorization, tasbih and saved hadith

These are saved in the `progress` table in the same private way. Each one is split into small items, such as the pages read on one day, in `src/lib/progress.js`. If two devices change the same item, both changes count: 5 pages on one and 3 on the other make 8. Settings such as the text size and vibration stay on each device.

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
