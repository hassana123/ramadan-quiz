"use client";

import { POINTS_PER_DEED } from "@/lib/deeds";
import { useDeeds } from "./useDeeds";
import { useExtraGames } from "./useExtraGames";
import { useQuizResults } from "./useQuizResults";

const add = (items) => items.reduce((sum, { points }) => sum + points, 0);

// total: every quiz and deed. The leaderboard adds up the same things for an account.
// quizTotal: every quiz, without deeds. Badges come from it.
export function usePoints() {
  const { scores } = useQuizResults();
  const { scores: extra } = useExtraGames();
  const { doneDays } = useDeeds();
  const quizTotal = add([...scores, ...extra]);

  return { total: quizTotal + doneDays.length * POINTS_PER_DEED, quizTotal };
}
