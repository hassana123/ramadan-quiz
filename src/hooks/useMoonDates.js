"use client";

import { useEffect, useSyncExternalStore } from "react";
import { applyMoonDates } from "@/lib/moonDates";
import { listenToSaved } from "@/lib/savedItems";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { fetchMoonDates } from "@/services/moonDates";

const HOUR = 3_600_000;

// Uses the dates admins set for Ramadan, and draws the component again when they change.
export function useMoonDates() {
  return useSyncExternalStore(listenToSaved, applyMoonDates, () => null);
}

// Asks for the newest dates when the app opens, and when someone comes back to it later.
export function useMoonSync() {
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let askedAt = -Infinity;
    const ask = () => {
      if (document.visibilityState !== "visible" || Date.now() - askedAt < HOUR) return;
      askedAt = Date.now();
      fetchMoonDates().catch(() => {
        askedAt = -Infinity; // offline: the saved dates stay, and the next time asks again
      });
    };
    ask();
    document.addEventListener("visibilitychange", ask);
    window.addEventListener("online", ask);
    return () => {
      document.removeEventListener("visibilitychange", ask);
      window.removeEventListener("online", ask);
    };
  }, []);
}
