"use client";

import { addDays } from "@/lib/dates";
import { getDeed } from "@/lib/deeds";
import { STORAGE_KEYS } from "@/lib/storageKeys";
import { getStreak } from "@/lib/streak";
import { useLocalStorage } from "./useLocalStorage";
import { useToday } from "./useToday";

const NO_DAYS = [];
const NO_CHOICES = {};
const SHOWN_DAYS = 7;

// The days whose deed is done, and the deeds people picked themselves. All on this device only.
export function useDeeds() {
  const today = useToday();
  const [doneDays, setDoneDays] = useLocalStorage(STORAGE_KEYS.deeds, NO_DAYS);
  const [choices, setChoices] = useLocalStorage(STORAGE_KEYS.deedChoices, NO_CHOICES);

  const describe = (day) => ({
    ...getDeed(day, choices[day]),
    day,
    isDone: doneDays.includes(day),
    isToday: day === today,
  });
  const choose = (day, id) => setChoices((saved) => ({ ...saved, [day]: id }));

  return {
    doneDays,
    count: doneDays.length,
    streak: today ? getStreak(doneDays, today) : 0,
    // The last seven days, ending today.
    days: today
      ? Array.from({ length: SHOWN_DAYS }, (_, index) =>
          describe(addDays(today, index + 1 - SHOWN_DAYS)),
        )
      : [],
    choose,
    // Marks a deed as done, or not done. Its id is kept, so the day always shows what was done.
    toggle({ day, id, isDone }) {
      if (!isDone) choose(day, id);
      setDoneDays((saved) =>
        isDone ? saved.filter((item) => item !== day) : [...new Set([...saved, day])],
      );
    },
  };
}
