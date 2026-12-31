"use client";

import { DAILY_QUESTIONS } from "@/lib/quizRules";
import { fetchRamadanQuiz, fetchShuffledQuiz } from "@/services/quiz";
import { useAuth } from "./useAuth";
import { useQuizResults } from "./useQuizResults";
import { useRamadanQuiz } from "./useRamadanQuiz";
import { useSaveAnswers } from "./useSaveAnswers";
import { useToday } from "./useToday";

// A round is one quiz someone can play. useQuiz runs it.
// id is null until the round is known. isShuffled: each game gets different questions.
// rank sends the answers to the leaderboard. It is null when the game does not count there.
// note is an extra line for the results screen, when there is one.

// Whether the score that counts is already in. For a player with an account, that is the one
// in the account: a game played as a guest, or one that never got through, doesn't count.
const isCounted = (result, user) => Boolean(user ? result?.isSaved : result);

export function useDailyRound() {
  const today = useToday();
  const { user, isLoading } = useAuth();
  const { daily, saveDaily } = useQuizResults();
  const { send } = useSaveAnswers();
  const game = { quiz: "normal", quizDate: today, playedOn: today };

  return {
    id: isLoading ? null : today,
    title: "Test your knowledge",
    subtitle: "Different questions every time you play",
    name: "the Hallaly quiz",
    scoreRule: "Your first score each day is the one that counts.",
    isShuffled: true,
    questions: DAILY_QUESTIONS,
    home: "/home",
    isDone: isCounted(daily[today], user),
    load: (options) => fetchShuffledQuiz(options),
    save: (result) => saveDaily(today, result),
    rank: user && ((answers) => send(game, answers)),
  };
}

// day: 1 to 30
export function useRamadanRound(day) {
  const playedOn = useToday();
  const { user, isLoading } = useAuth();
  const { season, days } = useRamadanQuiz();
  const { daily, saveDaily, saveRamadan } = useQuizResults();
  const { send } = useSaveAnswers();
  const isReady = season !== null && !isLoading;
  // In test mode, before Ramadan, the first game of the day is saved as that day's everyday quiz.
  // It reaches this week's leaderboard, and Ramadan's own scores stay clean.
  const isTest = season === "test";
  const game = isTest
    ? { quiz: "normal", quizDate: playedOn, playedOn }
    : { quiz: "ramadan", quizDate: days[day - 1]?.opensOn, playedOn };
  const isRanked = Boolean(user) && !(isTest && isCounted(daily[playedOn], user));

  const { result } = days[day - 1] ?? {};

  return {
    id: isReady ? `ramadan-${day}` : null,
    name: `day ${day} of the Hallaly Ramadan quiz`,
    scoreRule: "Your first score for each day is the one that counts.",
    home: "/quiz/ramadan",
    // In test mode, a day played before can still be the game that counts today.
    isDone: isTest ? Boolean(result) && !isRanked : isCounted(result, user),
    note:
      isTest && user && !isRanked
        ? "Test mode: only your first game each day goes on the leaderboard."
        : null,
    load: (options) => fetchRamadanQuiz(day, options),
    save: (score) => {
      const isDaily = isTest && isRanked;
      saveRamadan(season, day, { ...score, isDaily });
      if (isDaily) saveDaily(playedOn, score);
    },
    rank: isRanked ? (answers) => send(game, answers) : null,
  };
}
