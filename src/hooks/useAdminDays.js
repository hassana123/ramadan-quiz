"use client";

import { useEffect, useState } from "react";
import { getHijriDate } from "@/lib/hijri";
import { fetchQuestionBank, fetchSavedDays, removeDay, saveDay } from "@/services/admin";
import { useToday } from "./useToday";

// The 30 days as an admin sees them. status: "loading", "ready" or "failed"
export function useAdminDays() {
  const today = useToday();
  const year = today && getHijriDate(today).year;
  const [data, setData] = useState(null); // { questions, defaultDays, savedDays }
  const [hasFailed, setHasFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!year) return;
    let isCurrent = true;
    Promise.all([fetchQuestionBank(), fetchSavedDays(year)])
      .then(([bank, savedDays]) => {
        if (isCurrent) setData({ ...bank, savedDays });
      })
      .catch(() => {
        if (isCurrent) setHasFailed(true);
      });
    return () => {
      isCurrent = false;
    };
  }, [year, attempt]);

  const setSaved = (change) =>
    setData((old) => ({ ...old, savedDays: change(old.savedDays) }));
  const without = (day) => (days) => days.filter((other) => other.day !== day);

  let status = "loading";
  if (data) status = "ready";
  else if (hasFailed) status = "failed";

  return {
    status,
    year,
    questions: data?.questions ?? [],
    days: (data?.defaultDays ?? []).map((day) => {
      const saved = data.savedDays.find((other) => other.day === day.day);
      return { ...day, ...saved, isChosen: Boolean(saved) };
    }),
    retry: () => {
      setHasFailed(false);
      setAttempt(attempt + 1);
    },
    // Both throw when the change isn't saved.
    save: async (day) => {
      await saveDay(year, day);
      setSaved((days) => [...without(day.day)(days), day]);
    },
    reset: async (day) => {
      await removeDay(year, day);
      setSaved(without(day));
    },
  };
}
