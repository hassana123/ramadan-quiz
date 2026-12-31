# Supabase plan for Hallaly

Written on 31 December 2026. The Supabase project now exists with Google sign-in. The app can connect to it, and the file for the `profiles` table is ready to run. The question and score tables are still only a plan.

It covers the quiz questions, scores and accounts. It follows the choices in your requirements document: free, badges only, guests welcome, and Muslims in every country.

**Update, end of December 2026:** the admin role is now a column on `profiles`. There is no separate admins table. Live quiz rooms have two tables of their own. The files in `supabase/migrations` are what is really built.

**Update, 31 December 2026:** scores are now built, in a simpler way than the "Scores" part below. One table, `quiz_scores`, has a row for each player and quiz. Each right answer gives 10 points. No secret key is needed. A Ramadan day played late still counts, on the date it is played.

## How it will work

| | Guest | Signed in |
|---|---|---|
| Play the daily quiz | Yes | Yes |
| Practise as much as they like | Yes | Yes |
| Where progress is kept | On their device | In Supabase, on every device |
| Leaderboard | Can look | Can take part |

- **Guests never touch the database.** Their quiz uses the question file that comes with the app. It keeps working if Supabase is paused, and it saves your free limits.
- **Signed-in players are scored on the server.** The browser gets a question without its answer. It learns the answer only after the player has chosen.
- **Your spreadsheet stays the master list.** Changes go from the spreadsheet to `Hallaly-questions.json`, then into Supabase and the app together.

## The tables

### Questions and dates

**`seasons`**: one row for each Ramadan.

| Column | What it holds |
|---|---|
| `id` | The Hijri year, such as 1448 |
| `start_date` | The usual first day |
| `days` | 29 or 30 |
| `is_current` | Which Ramadan the app shows |

**`country_dates`**: for countries that start on a different day.

| Column | What it holds |
|---|---|
| `season_id`, `country_code` | Which Ramadan and which country |
| `start_date`, `days` | That country's first day and length |

**`questions`**: all 1,001 questions.

| Column | What it holds |
|---|---|
| `id` | The same ID as the spreadsheet, such as `1.1` or `N042` |
| `category`, `topic`, `level` | How it is grouped |
| `question`, `options` | The question and its four options |
| `correct_option` | 0 to 3, the same as the question file |
| `explanation`, `source` | Shown after the player answers |
| `is_active` | Turn a question off without deleting it |

**`quiz_days`**: when each day's ranked quiz is open.

| Column | What it holds |
|---|---|
| `season_id`, `day` | Day 1 to 30 |
| `opens_at`, `closes_at` | The ranked window, the same for everyone |

**`quiz_day_questions`**: the 10 questions for each day.

| Column | What it holds |
|---|---|
| `season_id`, `day`, `position` | Which day, and place 1 to 10 |
| `question_id` | The question. It can appear only once in a season. |

### Accounts

Supabase keeps emails and sign-in details in its own protected area. We add one table.

**`profiles`**: one row for each account.

| Column | What it holds |
|---|---|
| `user_id` | Links to the Supabase account |
| `username` | 2 to 30 characters, and different for every person. The only personal detail other people see. |
| `country_code`, `time_zone` | Private. Used for the right Ramadan day. |
| `day_shift` | -1, 0 or 1, to match a local moon sighting |
| `on_leaderboard` | The player can choose not to appear |
| `is_hidden` | You can hide a rude name |

### Scores

**`quiz_attempts`**: one row for each player and day.

| Column | What it holds |
|---|---|
| `id`, `user_id`, `season_id`, `day` | Who played, and which day. Only one row is allowed for each player and day. |
| `is_ranked` | No for days brought over from guest play |
| `started_at`, `finished_at` | Set by the server, not the player's device |
| `correct_count`, `score` | Worked out by the server |

**`quiz_answers`**: one row for each question answered.

| Column | What it holds |
|---|---|
| `attempt_id`, `position` | Which attempt and question. Each can be answered only once. |
| `question_id` | The question |
| `option_order` | The shuffled order this player saw |
| `chosen_option`, `is_correct`, `answered_at` | What they chose, and when |

**`question_reports`**: for the "Report a mistake" link.

| Column | What it holds |
|---|---|
| `question_id`, `message` | What the person thinks is wrong |
| `user_id` | Empty for guests |
| `status`, `created_at` | New, fixed or no change needed |

The leaderboard, streaks and badges need no tables. They are worked out from `quiz_attempts`, so they can never disagree with the scores.

## Quiz rules

1. Every day has 10 questions: 4 easy, 4 medium and 2 hard. Easy ones come first.
2. Each correct answer gives 50 points, so the most is 500 a day and 15,000 over 30 days.
3. The player has 5 minutes. The server keeps the time, so refreshing the page does not add more.
4. Each player gets one ranked attempt a day. Practice is unlimited and never saved.
5. The options are shuffled for each player.
6. The leaderboard has two views: today and the whole month. Players with equal scores share a place.
7. "Today" means the same Ramadan day number, not the same calendar date. Each ranked quiz stays open for about three days, which covers every time zone and a one-day moon-sighting difference.
8. After that, the day is open for practice only.

## Who can see and change what

| Table | Player's browser | Hallaly's server | You, in Supabase |
|---|---|---|---|
| `seasons`, `country_dates`, `quiz_days` | Read | Read | Full control |
| `questions`, `quiz_day_questions` | **Nothing** | Read | Full control |
| `profiles` | Read and edit their own, except `is_hidden` | Read, create and hide | Full control |
| `quiz_attempts`, `quiz_answers` | Read their own finished attempts. **Never write.** | Write | Full control |
| `question_reports` | Nothing | Add | Full control |

- Row-level security will be on for every table. That is Supabase's way of limiting each person to their own rows.
- The leaderboard gives out only a place, a display name and a score.
- Supabase has two keys. The **publishable** key is safe in the browser. The **secret** key can do everything, so it goes only in Vercel's settings and a local file that git ignores. Never paste it in a chat or commit it.

**What this does not stop:** a player can see the answers first by playing as a guest, or by reading the question file, because your GitHub repo is public. That is acceptable for badges. Before you ever offer prizes, make the repo private and use new questions.

## Signing in

- **Google** is the main button.
- **Email** needs a separate email-sending service. Supabase's built-in one sends only 2 emails an hour, and only to members of your own Supabase team. Start with Google, then add email once a service is chosen.
- **When a guest signs up**, their completed days come with them. Those days count for streaks and badges, but not for the leaderboard.
- **Deleting an account** also deletes its profile, attempts and answers. Mistake reports stay, without the person's name.
- Supabase's hidden guest accounts are not used. They are limited to 30 an hour for each internet address by default, which one mosque or campus could reach.

## Staying free

| Limit on the free plan | What it means for Hallaly |
|---|---|
| 500 MB database | About 50 MB for every 1,000 people who play all 30 days. This is my estimate. |
| 50,000 monthly users | Only signed-in people count |
| Paused after about a week with little activity | Resume it well before Ramadan. Guests can still play while it is paused. |

After Ramadan, export the scores, then clear `quiz_answers` to free the space.

## What happens to Firebase

1. Tighten the live rules now. They are in `Hallaly-import-plan.md`.
2. Leave the old quiz running until the new app is ready.
3. Start the new leaderboard empty. Old scores belong to typed names, so they cannot be matched to accounts.
4. Keep Firebase only for push notifications.

## Building it

| Step | Who |
|---|---|
| 1. Create a free Supabase project. Choose a region in Europe, a middle point for players worldwide. It is hard to change later. | You |
| 2. Create the tables and access rules, saved as files in this project | Claude |
| 3. Choose 300 questions for the 30 days, for you to approve | Claude |
| 4. Import the questions, and check that all 1,001 arrived unchanged | Claude |
| 5. Test the rules: another player's scores, reading answers early, playing twice | Claude |
| 6. Set up Google sign-in in Google Cloud and Supabase | You, with a guide |
| 7. Build sign-in, the quiz and the leaderboard in the app | Claude, with your design |

Your timeline has Supabase and accounts between 5 and 11 January, and the quiz between 19 and 25 January.

## Not in this plan

These come later as their own tables: the worship checklist, Quran plan, dua journal, reminders and groups. Worship records are sensitive, so they need clear consent before they are saved to an account.

## Sources

- [Supabase: anonymous sign-ins](https://supabase.com/docs/guides/auth/auth-anonymous)
- [Supabase: sending emails](https://supabase.com/docs/guides/auth/auth-smtp)
- [Supabase: API keys](https://supabase.com/docs/guides/getting-started/api-keys)
- [Supabase: securing your API](https://supabase.com/docs/guides/api/securing-your-api)
- [Supabase: when free projects pause](https://supabase.com/kb/faqs/platform/free-project-pausing)
- [Supabase: billing and free limits](https://supabase.com/docs/guides/platform/billing-on-supabase)
