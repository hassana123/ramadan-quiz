"use client";

import { useScoreSync } from "@/hooks/useScoreSync";

// Draws nothing. It is in the layout, so it runs once per visit on any page.
export function ScoreSync() {
  useScoreSync();
  return null;
}
