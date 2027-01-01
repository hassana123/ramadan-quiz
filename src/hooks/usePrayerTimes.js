"use client";

import { getPrayerMoment } from "@/lib/prayerTimes";
import { useClock } from "./useClock";
import { usePrayerPlace } from "./usePrayerPlace";

// The place, its settings, and moment: what is happening now. moment is null without a place.
export function usePrayerTimes() {
  const now = useClock();
  const prayers = usePrayerPlace();
  const { place, settings } = prayers;
  return {
    ...prayers,
    now,
    isReady: now !== null,
    moment: now !== null && place ? getPrayerMoment(now, place, settings) : null,
  };
}
