"use client";

import { PROGRESS } from "@/lib/progress";
import { getGoal, getPaceMessage, getQuranProgress } from "@/lib/quran";
import { getWeek } from "@/lib/ramadan";
import { getStreak } from "@/lib/streak";
import { useProgress } from "./useProgress";
import { useToday } from "./useToday";

// The reading goal and pages read.
export function useQuran() {
  const today = useToday();
  const [saved, setSaved] = useProgress(PROGRESS.quran);

  const goal = getGoal(saved.goal);
  const totalPages = Object.values(saved.pages).reduce((sum, pages) => sum + pages, 0);
  const progress = getQuranProgress(totalPages, goal);

  const daysRead = Object.keys(saved.pages).filter((day) => saved.pages[day] > 0);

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
    streak: today ? getStreak(daysRead, today) : 0,
    // This week, Monday first: [{ key, weekday, isToday, pages }]
    week: today ? getWeek(today, daysRead).map((day) => ({ ...day, pages: saved.pages[day.key] ?? 0 })) : [],
    paceMessage:
      today && getPaceMessage({ today, totalPages, goal, isFinished: progress.isFinished }),
    setGoal: (id) => setSaved((old) => ({ ...old, goal: id })),
    logPages: (pages) => setPagesToday((read) => read + pages),
    clearToday: () => setPagesToday(() => 0),
  };
}
