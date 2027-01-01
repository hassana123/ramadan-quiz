"use client";

import { PROGRESS } from "@/lib/progress";
import { getGoal, getPaceMessage, getQuranProgress } from "@/lib/quran";
import { useProgress } from "./useProgress";
import { useToday } from "./useToday";

// The reading goal and pages read.
export function useQuran() {
  const today = useToday();
  const [saved, setSaved] = useProgress(PROGRESS.quran);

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
