"use client";

import { POINTS_PER_DEED } from "@/lib/deeds";
import { getRamadanDay, getWeek } from "@/lib/ramadan";
import { useDeeds } from "./useDeeds";
import { useQuizResults } from "./useQuizResults";
import { useToday } from "./useToday";

const add = (items) => items.reduce((sum, { points }) => sum + points, 0);

// Points on this device: { total, week, ramadan } from the quiz and daily deeds together.
// quiz has the same three from the quiz alone, because deeds stay off the leaderboard.
export function usePoints() {
  const today = useToday();
  const { scores } = useQuizResults();
  const { doneDays } = useDeeds();
  const week = today ? getWeek(today, []).map(({ key }) => key) : [];

  const sum = (earned) => ({
    total: add(earned),
    week: add(earned.filter(({ day }) => week.includes(day))),
    ramadan: add(earned.filter(({ day }) => getRamadanDay(day))),
  });

  return {
    ...sum([...scores, ...doneDays.map((day) => ({ day, points: POINTS_PER_DEED }))]),
    quiz: sum(scores),
  };
}
