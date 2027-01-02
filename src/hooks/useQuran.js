"use client";

import { getKhatm, getKhatmMessage, makePlan } from "@/lib/khatm";
import { PROGRESS } from "@/lib/progress";
import { getGoal, getPaceMessage, getQuranProgress, PAGES } from "@/lib/quran";
import { getWeek } from "@/lib/ramadan";
import { getStreak } from "@/lib/streak";
import { useProgress } from "./useProgress";
import { useToday } from "./useToday";

// The reading goal and pages read. khatm: the plan to finish by Eid, or null. While it runs it
// decides how many pages a day.
export function useQuran() {
  const today = useToday();
  const [saved, setSaved] = useProgress(PROGRESS.quran);

  const totalPages = Object.values(saved.pages).reduce((sum, pages) => sum + pages, 0);
  const khatm = today ? getKhatm({ plan: saved.plan, today, pages: saved.pages }) : null;
  const isPlanned = Boolean(khatm) && khatm.perDay > 0;
  const goal = isPlanned
    ? { id: "khatm", juz: (saved.plan.finish / PAGES) * 30, pagesPerDay: khatm.perDay }
    : getGoal(saved.goal);
  const progress = getQuranProgress(totalPages, goal);

  const daysRead = Object.keys(saved.pages).filter((day) => saved.pages[day] > 0);

  function setPagesToday(change) {
    setSaved((old) => ({
      ...old,
      pages: { ...old.pages, [today]: change(old.pages[today] ?? 0) },
    }));
  }

  function getMessage() {
    if (isPlanned && khatm.status !== "finished") return getKhatmMessage(khatm);
    return getPaceMessage({ today, totalPages, goal, isFinished: progress.isFinished });
  }

  return {
    goal,
    khatm,
    totalPages,
    pagesToday: saved.pages[today] ?? 0,
    ...progress,
    streak: today ? getStreak(daysRead, today) : 0,
    // This week, Monday first: [{ key, weekday, isToday, pages }]
    week: today ? getWeek(today, daysRead).map((day) => ({ ...day, pages: saved.pages[day.key] ?? 0 })) : [],
    paceMessage: today && getMessage(),
    setGoal: (id) => setSaved((old) => ({ ...old, goal: id, plan: null })),
    // startsIn: "now" or "ramadan"
    startKhatm: (startsIn) =>
      setSaved((old) => ({ ...old, plan: makePlan({ today, startsIn, totalPages }) })),
    stopKhatm: () => setSaved((old) => ({ ...old, plan: null })),
    logPages: (pages) => setPagesToday((read) => read + pages),
    clearToday: () => setPagesToday(() => 0),
  };
}
