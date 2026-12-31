# Moving the questions into Hallaly

This is a plan only. Nothing here has been done yet, and no app code has changed.

## The files

| File | What it is for |
|---|---|
| `Hallaly-quiz-questions.xlsx` | The master list. Make every change here. |
| `Hallaly-questions.json` | The 1,001 usable questions, ready for the app. Made from the spreadsheet on 31 December 2026. |

If the spreadsheet changes, make the JSON file again before you import it. Do not edit the JSON by hand.

## What each question looks like

The names match what the app already uses, so the quiz page can read the questions as they are.

| Field | Meaning |
|---|---|
| `id` | Question number, such as `1.1` or `N042`. Never reuse one. |
| `category`, `topic` | The group and the topic inside it |
| `question`, `options` | The question and its four options |
| `correctOption` | Counts from 0, as the app does now. The spreadsheet counts from 1. |
| `justification` | The explanation shown after an answer |
| `source` | The verse, hadith or website behind the answer. New to the app. |
| `level` | Easy, Medium or Hard. New to the app. |
| `needsReview` | `true` for the 18 questions in the "Review list" tab |

## Steps

1. **Finish the review.** Have a knowledgeable person go through the "Review list" tab. Update the spreadsheet, then make the JSON file again.
2. **Keep a copy of the live questions.** Export `quizQuestions` from Firebase before replacing anything.
3. **Choose the questions for each day.** See the next section.
4. **Load them into a test copy first.** Check that all the days open, every question has four options, and the right answer is marked.
5. **Switch the live app over.** Keep the old copy until Ramadan has started without problems.

If you move to Supabase, do it before step 4 so that you import only once. One `questions` table with the fields above is enough, plus a `quiz_days` table that says which questions appear on which day.

## Choosing the daily questions

A suggestion for 30 days with 10 questions a day:

| Level | Each day | For 30 days | In the list |
|---|---|---|---|
| Easy | 4 | 120 | 227 |
| Medium | 4 | 120 | 531 |
| Hard | 2 | 60 | 243 |

- Start each day with the easy ones.
- Use at least four categories a day.
- Put the Laylat al-Qadr questions in the last ten days, and the Badr questions around day 17.
- Leave out any question where `needsReview` is `true` until it has been reviewed.
- Write the day in the "Day used" column, so the same question is not used again next year.

This uses 300 questions. The other 701 can go into a practice mode or be kept for later years.

## Fix before launch: Firebase rules

The questions could be read on 31 December 2026 without signing in. That is fine for reading questions. But if your rule is the usual test rule with an end date, it also lets **anyone change or delete** your questions and leaderboard until that date.

These rules should close most of that gap. They are based on what the app code saves today and **have not been tested**, so try them in the Rules Playground in the Firebase console first.

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /quizQuestions/{day} {
      allow read: if true;
      allow write: if false;
    }
    match /LeaderBoard/{entry} {
      allow read: if true;
      allow create, update: if request.resource.data.keys().hasOnly(['name', 'score', 'timestamp'])
        && request.resource.data.name is string
        && request.resource.data.name.size() > 0
        && request.resource.data.name.size() <= 60
        && request.resource.data.score is int
        && request.resource.data.score >= 0
        && request.resource.data.score <= 750;
      allow delete: if false;
    }
  }
}
```

- You can still edit questions yourself in the Firebase console, because these rules do not apply there.
- 750 is the highest score today: 15 questions at 50 points each.
- Anyone can still send a false score or change another person's score, because the app has no accounts yet. Accounts will fix that.
- If you use other collections, add a rule for each one. Everything not listed is blocked.
