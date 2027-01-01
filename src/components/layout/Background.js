"use client";

import { useEffect } from "react";
import { useActivity } from "@/hooks/useActivity";
import { useReminderSync } from "@/hooks/useReminderSync";
import { useScoreSync } from "@/hooks/useScoreSync";
import { startServiceWorker } from "@/lib/install";

// Draws nothing. It is in the layout, so its work runs on every page.
export function Background() {
  useScoreSync();
  useActivity();
  useReminderSync();
  useEffect(startServiceWorker, []);
  return null;
}
