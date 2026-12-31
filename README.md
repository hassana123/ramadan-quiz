# Hallaly

An Islamic quiz app for Ramadan, built with Next.js and Tailwind CSS.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Where things are

| Path | What it holds |
|---|---|
| `src/app` | Pages, the layout and the brand colours (`globals.css`) |
| `src/lib/questions.js` | Reads the quiz questions, on the server only |
| `Hallaly-questions.json` | The 1,001 questions the app uses |
| `Hallaly-quiz-questions.xlsx` | The master question list. Make changes here first. |
| `Hallaly-import-plan.md` | Plan for daily questions and the database |
