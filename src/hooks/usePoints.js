"use client";

import { POINTS_PER_DEED } from "@/lib/deeds";
import { getRamadanDay, getWeek } from "@/lib/ramadan";
import { useDeeds } from "./useDeeds";
import { useExtraGames } from "./useExtraGames";
import { useQuizResults } from "./useQuizResults";
import { useToday } from "./useToday";

const add = (items) => items.reduce((sum, { points }) => sum + points, 0);

// Points on this device: { total, week, ramadan } from the quiz and daily deeds together.
// quiz has the same three from the quizzes that count for the leaderboard.
// quizTotal is every quiz, without deeds. Badges come from it.
export function usePoints() {
  const today = useToday();
  const { scores } = useQuizResults();
  const { scores: extra } = useExtraGames();
  const { doneDays } = useDeeds();
  const week = today ? getWeek(today, []).map(({ key }) => key) : [];

  const sum = (earned) => ({
    total: add(earned),
    week: add(earned.filter(({ day }) => week.includes(day))),
    ramadan: add(earned.filter(({ day }) => getRamadanDay(day))),
  });

  return {
    ...sum([...scores, ...extra, ...doneDays.map((day) => ({ day, points: POINTS_PER_DEED }))]),
    quiz: sum(scores),
    quizTotal: add([...scores, ...extra]),
  };
}
