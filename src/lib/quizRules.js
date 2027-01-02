// Change the quizzes here and every screen follows.
export const POINTS_PER_ANSWER = 10;
export const SECONDS_PER_QUESTION = 30;
// After an answer, or when time runs out, the right answer shows for this long.
// Then the next question, or the results, opens by itself.
export const SECONDS_BEFORE_NEXT = 5;

// The everyday quiz: how many of each level. They are asked in a random order.
export const DAILY_MIX = [
  { level: "Easy", count: 2 },
  { level: "Medium", count: 6 },
  { level: "Hard", count: 2 },
];

// A Ramadan day: how many of each level, in the order they are asked.
// The database also expects 10 for each Ramadan day: see supabase/migrations.
export const RAMADAN_MIX = [
  { level: "Easy", count: 4 },
  { level: "Medium", count: 4 },
  { level: "Hard", count: 2 },
];

const add = (mix) => mix.reduce((sum, { count }) => sum + count, 0);
export const DAILY_QUESTIONS = add(DAILY_MIX);
export const RAMADAN_QUESTIONS = add(RAMADAN_MIX);

export const getMinutes = (questions) => Math.ceil((questions * SECONDS_PER_QUESTION) / 60);
