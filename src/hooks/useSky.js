"use client";

import { useSyncExternalStore } from "react";
import { getSky } from "@/lib/sky";

function subscribe(onChange) {
  const timer = setInterval(onChange, 60_000);
  return () => clearInterval(timer);
}

// "dawn", "day", "dusk" or "night", for the time where the person is.
export function useSky() {
  return useSyncExternalStore(subscribe, () => getSky(new Date().getHours()), () => "night");
}
