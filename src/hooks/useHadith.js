"use client";

import { useState } from "react";
import { addDays } from "@/lib/dates";
import { getHadith, getHadithsById } from "@/lib/hadith";
import { PROGRESS } from "@/lib/progress";
import { useProgress } from "./useProgress";
import { useToday } from "./useToday";

const DAYS_BACK = 3; // the list has four hadith, so going further back would only repeat them

// Today's hadith, the days before it, and the saved ones.
export function useHadith() {
  const today = useToday();
  const [savedIds, setSavedIds] = useProgress(PROGRESS.hadith);
  const [daysBack, setDaysBack] = useState(0);
  const [openSavedId, setOpenSavedId] = useState(null);

  const saved = getHadithsById(savedIds);
  const openSaved = getHadithsById([openSavedId])[0];
  const day = today && !openSaved ? addDays(today, -daysBack) : null;
  const hadith = openSaved ?? (day && getHadith(day));

  function goBack(days) {
    setOpenSavedId(null);
    setDaysBack(days);
  }

  return {
    hadith,
    day, // null when it is one from the saved list
    isToday: day !== null && daysBack === 0,
    isSaved: Boolean(hadith && savedIds.includes(hadith.id)),
    saved,
    openSaved: setOpenSavedId,
    backToToday: () => goBack(0),
    // undefined when there is nothing further that way
    showEarlier: day && daysBack < DAYS_BACK ? () => goBack(daysBack + 1) : undefined,
    showLater: day && daysBack > 0 ? () => goBack(daysBack - 1) : undefined,
    toggleSaved() {
      setSavedIds((ids) =>
        ids.includes(hadith.id) ? ids.filter((id) => id !== hadith.id) : [...ids, hadith.id],
      );
    },
  };
}
