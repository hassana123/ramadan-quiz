import "server-only";
import { getReadyQuestions } from "./questions";
import { DAILY_MIX } from "./quizRules";
import { shuffle } from "./shuffle";

// Questions for one game of the everyday quiz, at random.
// ramadanDays: their questions are left out, so Ramadan's quizzes stay a surprise.
export function getShuffledQuestions(ramadanDays) {
  const taken = new Set(ramadanDays.flatMap(({ questionIds }) => questionIds));
  const free = shuffle(getReadyQuestions().filter(({ id }) => !taken.has(id)));
  return shuffle(
    DAILY_MIX.flatMap(({ level, count }) =>
      free.filter((question) => question.level === level).slice(0, count),
    ),
  );
}

export function findQuestion(id) {
  return getReadyQuestions().find((question) => question.id === id);
}
