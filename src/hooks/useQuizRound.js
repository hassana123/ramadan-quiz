"use client";

import { DAILY_QUESTIONS } from "@/lib/quizRules";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { fetchRamadanQuiz, fetchShuffledQuiz } from "@/services/quiz";
import { useAuth } from "./useAuth";
import { useExtraGames } from "./useExtraGames";
import { useQuizResults } from "./useQuizResults";
import { useRamadanQuiz } from "./useRamadanQuiz";
import { useRamadanTitles } from "./useRamadanTitles";
import { useSaveAnswers } from "./useSaveAnswers";
import { useToday } from "./useToday";

// A round is one quiz someone can play. useQuiz runs it.
// id is null until the round is known. isShuffled: each game gets different questions.
// rank sends the answers to the leaderboard. It is null when the game does not count there.
// kind is "quiz" or "ramadan", for counting how many people play.
// addExtra keeps the points of a game played when isDone is already true. Without it, such a
// game is practice.
// doneNote tells people what another game does.
// heading says what it is about, on every question: { icon, label, title }, or nothing.
// note is an extra line for the results screen, when there is one.

// Whether the score that counts is already in: the one in the database, for guests too.
// A game that never got through doesn't count. Without a database, any game counts.
const isCounted = (result) => Boolean(isSupabaseConfigured ? result?.isSaved : result);

// topic: { id, name }, or null for a mix of everything.
export function useDailyRound(topic = null) {
  const today = useToday();
  const { isLoading, isGuest } = useAuth();
  const { daily, saveDaily } = useQuizResults();
  const { send } = useSaveAnswers();
  const { add } = useExtraGames();
  const game = { quiz: "normal", quizDate: today, playedOn: today };

  return {
    id: isLoading ? null : today,
    kind: "quiz",
    title: "Test your knowledge",
    subtitle: "Different questions every time you play",
    heading: topic && { icon: "book", label: "Your topic", title: topic.name },
    name: topic ? `the Hallaly quiz on ${topic.name}` : "the Hallaly quiz",
    doneNote: isGuest
      ? "Sign in and every quiz you play counts on the leaderboard."
      : "Every quiz you play adds to your points on the leaderboard.",
    isShuffled: true,
    questions: DAILY_QUESTIONS,
    home: "/home",
    isDone: isCounted(daily[today]),
    load: (options) => fetchShuffledQuiz(topic?.id, options),
    save: (result) => saveDaily(today, result),
    addExtra: (answers, correct) => add({ day: today, answers, correct }),
    rank: isSupabaseConfigured ? (answers) => send(game, answers) : null,
  };
}

// day: 1 to 30
export function useRamadanRound(day) {
  const playedOn = useToday();
  const { isLoading } = useAuth();
  const { season, days } = useRamadanQuiz();
  const { daily, saveDaily, saveRamadan } = useQuizResults();
  const { send } = useSaveAnswers();
  const titles = useRamadanTitles();
  const isReady = season !== null && !isLoading;
  // In test mode, before Ramadan, the first game of the day is saved as that day's everyday quiz.
  // It reaches this week's leaderboard, and Ramadan's own scores stay clean.
  const isTest = season === "test";
  const game = isTest
    ? { quiz: "normal", quizDate: playedOn, playedOn }
    : { quiz: "ramadan", quizDate: days[day - 1]?.opensOn, playedOn };
  const isRanked = isSupabaseConfigured && !(isTest && isCounted(daily[playedOn]));

  const { result } = days[day - 1] ?? {};

  return {
    id: isReady ? `ramadan-${day}` : null,
    kind: "ramadan",
    heading: { icon: "moon", label: `Ramadan day ${day}`, title: titles[day] },
    name: `day ${day} of the Hallaly Ramadan quiz`,
    doneNote: "This is practice. Your first score for each day is the one that counts.",
    home: "/quiz/ramadan",
    // In test mode, a day played before can still be the game that counts today.
    isDone: isTest ? Boolean(result) && !isRanked : isCounted(result),
    note:
      isTest && isSupabaseConfigured && !isRanked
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
