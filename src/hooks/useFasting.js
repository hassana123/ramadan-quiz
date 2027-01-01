"use client";

import { useState } from "react";
import { toDayNumber } from "@/lib/dates";
import { getDebt, getFastDays, getMadeUpDays, getRamadan, isInRamadan } from "@/lib/fasting";
import { PROGRESS } from "@/lib/progress";
import { useProgress } from "./useProgress";
import { useToday } from "./useToday";

// Someone's fasts. Private: never on the leaderboard, and never worth points.
export function useFasting() {
  const today = useToday();
  const [fasts, setFasts] = useProgress(PROGRESS.fasting);
  const [back, setBack] = useState(0); // years before the coming Ramadan
  if (!today) return { isReady: false };

  const month = getRamadan(today, back);
  const days = getFastDays(month, fasts, today);

  // state: "fasted", "missed", "madeup", or null to clear the day
  function mark(day, state) {
    setFasts((old) => {
      const { [day]: _, ...others } = old.days;
      return { ...old, days: state ? { ...others, [day]: state } : others };
    });
  }

  return {
    isReady: true,
    today,
    isRamadan: isInRamadan(today),
    year: month.year,
    startsIn: Math.max(0, toDayNumber(month.start) - toDayNumber(today)),
    days,
    fasted: days.filter(({ state }) => state === "fasted").length,
    missed: days.filter(({ state }) => state === "missed").length,
    debt: getDebt(fasts),
    owed: fasts.owed,
    madeUpDays: getMadeUpDays(fasts),
    mark,
    setOwed: (owed) => setFasts((old) => ({ ...old, owed })),
    showBefore: () => setBack(back + 1),
    showAfter: back > 0 ? () => setBack(back - 1) : null,
  };
}
