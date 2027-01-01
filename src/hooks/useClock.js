"use client";

import { useSyncExternalStore } from "react";

function subscribe(onChange) {
  const timer = setInterval(onChange, 1000);
  return () => clearInterval(timer);
}

// The time now in milliseconds, updated every second. null while the page is loading.
export function useClock() {
  return useSyncExternalStore(
    subscribe,
    () => Math.floor(Date.now() / 1000) * 1000,
    () => null,
  );
}
