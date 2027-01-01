"use client";

import { useState, useSyncExternalStore } from "react";
import { getReminderTimes, hasReminders, NO_REMINDERS } from "@/lib/reminders";
import { STORAGE_KEYS } from "@/lib/storageKeys";
import { areRemindersSetUp, askPermission, canRemind, getPermission } from "@/services/reminders";
import { useClock } from "./useClock";
import { useLocalStorage } from "./useLocalStorage";
import { usePrayerPlace } from "./usePrayerPlace";

// Coming back from the phone's settings is when the answer may have changed.
function listenToPermission(onChange) {
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
}

// Choosing reminders. useReminderSync sends them on.
// status: "loading", "not-set-up", "unsupported", "blocked" or "ready"
export function useReminders() {
  const now = useClock();
  const prayers = usePrayerPlace();
  const [saved, setSaved] = useLocalStorage(STORAGE_KEYS.reminders, NO_REMINDERS);
  const permission = useSyncExternalStore(listenToPermission, getPermission, () => null);
  const [isRefused, setIsRefused] = useState(false);
  const reminders = { ...NO_REMINDERS, ...saved };

  let status = "ready";
  if (permission === null || now === null) status = "loading";
  else if (!areRemindersSetUp) status = "not-set-up";
  else if (!canRemind()) status = "unsupported";
  else if (permission === "denied" || (isRefused && permission !== "granted")) status = "blocked";

  const isOn = status === "ready" && permission === "granted" && hasReminders(reminders);

  return {
    status,
    prayers,
    reminders,
    isOn,
    next: isOn
      ? getReminderTimes({ reminders, place: prayers.place, prayerSettings: prayers.settings, now, days: 2 })[0]
      : undefined,
    // The phone asks for permission the first time something is turned on.
    async change(changes) {
      const isAsking = hasReminders({ ...NO_REMINDERS, ...changes }) && getPermission() !== "granted";
      if (isAsking && (await askPermission()) !== "granted") {
        setIsRefused(true);
        return;
      }
      setIsRefused(false);
      setSaved((old) => ({ ...NO_REMINDERS, ...old, ...changes }));
    },
  };
}
