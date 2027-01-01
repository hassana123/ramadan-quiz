"use client";

import { useRamadanQuiz } from "./useRamadanQuiz";

const ALL = { value: "all", text: "All time" };
const WEEK = { value: "week", text: "This week" };
const RAMADAN = { value: "ramadan", text: "Ramadan" };
const LAST_YEAR = { value: "last-year", text: "Last year" };

// The boards people can choose from. The first one is shown first: this Ramadan while it lasts,
// and everyone's whole total the rest of the year. [] while the page is loading.
export function useLeaderboardPeriods() {
  const { season, today } = useRamadanQuiz();
  if (season === null) return [];
  if (today) return [RAMADAN, ALL, WEEK, LAST_YEAR];
  const hasRamadanBegun = season !== "test";
  return hasRamadanBegun ? [ALL, WEEK, RAMADAN, LAST_YEAR] : [ALL, WEEK, LAST_YEAR];
}
