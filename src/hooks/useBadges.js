"use client";

import { getBadgeProgress } from "@/lib/badges";
import { usePoints } from "./usePoints";

// Badges come from quiz points only, so nobody collects them for worship.
export function useBadges() {
  const { quizTotal } = usePoints();
  return { points: quizTotal, ...getBadgeProgress(quizTotal) };
}
