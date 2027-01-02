"use client";

import { useSyncExternalStore } from "react";
import { toDateKey } from "@/lib/dates";
import { useMoonDates } from "./useMoonDates";

function subscribe(onChange) {
  const timer = setInterval(onChange, 60_000); // notices midnight
  return () => clearInterval(timer);
}

// Today as "2027-02-08" in the person's time zone. null while the page is loading.
export function useToday() {
  useMoonDates(); // the Hijri date of today can change
  return useSyncExternalStore(
    subscribe,
    () => toDateKey(new Date()),
    () => null,
  );
}
