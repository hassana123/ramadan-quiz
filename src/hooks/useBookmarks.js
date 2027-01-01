"use client";

import { PROGRESS } from "@/lib/progress";
import { getSurah } from "@/lib/quran";
import { getVersePage } from "@/lib/reader";
import { useProgress } from "./useProgress";

// The verses someone saved, newest first.
export function useBookmarks() {
  const [saved, setSaved] = useProgress(PROGRESS.bookmarks);
  return {
    bookmarks: Object.entries(saved)
      .sort(([, a], [, b]) => b - a)
      .map(([id, savedAt]) => {
        const [surah, verse] = id.split(":").map(Number);
        return { id, savedAt, surah: getSurah(surah), verse, page: getVersePage(surah, verse) };
      }),
    isSaved: (id) => id in saved,
    toggle: (id) =>
      setSaved(({ [id]: when, ...others }) => (when ? others : { ...others, [id]: Date.now() })),
  };
}
