"use client";

import { useRamadanQuiz } from "./useRamadanQuiz";

const WEEK = { value: "week", text: "This week" };
const RAMADAN = { value: "ramadan", text: "All Ramadan" };
const LAST_YEAR = { value: "last-year", text: "Last year" };

// The boards people can choose from. The first one is shown first: this Ramadan while it lasts,
// and this week the rest of the year. [] while the page is loading.
export function useLeaderboardPeriods() {
  const { season, today } = useRamadanQuiz();
  if (season === null) return [];
  if (today) return [RAMADAN, WEEK, LAST_YEAR];
  const hasRamadanBegun = season !== "test";
  return hasRamadanBegun ? [WEEK, RAMADAN, LAST_YEAR] : [WEEK, LAST_YEAR];
}
