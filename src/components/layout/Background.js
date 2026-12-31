"use client";

import { useActivity } from "@/hooks/useActivity";
import { useScoreSync } from "@/hooks/useScoreSync";

// Draws nothing. It is in the layout, so its work runs on every page.
export function Background() {
  useScoreSync();
  useActivity();
  return null;
}
