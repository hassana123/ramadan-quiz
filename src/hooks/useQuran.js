"use client";

import { DEFAULT_GOAL, getGoal, getPaceMessage, getQuranProgress } from "@/lib/quran";
import { STORAGE_KEYS } from "@/lib/storageKeys";
import { useLocalStorage } from "./useLocalStorage";
import { useToday } from "./useToday";

const EMPTY = { goal: DEFAULT_GOAL, pages: {} }; // pages: { "2027-02-08": 20 }

// The reading goal and pages read, saved on this device.
export function useQuran() {
  const today = useToday();
  const [saved, setSaved] = useLocalStorage(STORAGE_KEYS.quran, EMPTY);

  const goal = getGoal(saved.goal);
  const totalPages = Object.values(saved.pages).reduce((sum, pages) => sum + pages, 0);
  const progress = getQuranProgress(totalPages, goal);

  function setPagesToday(change) {
    setSaved((old) => ({
      ...old,
      pages: { ...old.pages, [today]: change(old.pages[today] ?? 0) },
    }));
  }

  return {
    goal,
    pagesToday: saved.pages[today] ?? 0,
    ...progress,
    paceMessage:
      today && getPaceMessage({ today, totalPages, goal, isFinished: progress.isFinished }),
    setGoal: (id) => setSaved((old) => ({ ...old, goal: id })),
    logPages: (pages) => setPagesToday((read) => read + pages),
    clearToday: () => setPagesToday(() => 0),
  };
}
