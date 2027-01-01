"use client";

import { PROGRESS } from "@/lib/progress";
import { getStreak } from "@/lib/streak";
import { useExtraGames } from "./useExtraGames";
import { useProgress } from "./useProgress";
import { useQuizResults } from "./useQuizResults";
import { useToday } from "./useToday";

// The days someone played a quiz of any kind, and how many of them are in a row.
// An account keeps its days, so the streak is the same on every device.
export function usePlayedDays() {
  const today = useToday();
  const { scores } = useQuizResults();
  const { scores: extra } = useExtraGames();
  const [kept, setKept] = useProgress(PROGRESS.quizDays);
  const playedDays = [...new Set([...kept, ...[...scores, ...extra].map(({ day }) => day)])];

  return {
    playedDays,
    streak: today ? getStreak(playedDays, today) : 0,
    // Saves the days this device knows about in the account.
    keep() {
      if (playedDays.length > kept.length) {
        setKept((days) => [...new Set([...days, ...playedDays])]);
      }
    },
  };
}
