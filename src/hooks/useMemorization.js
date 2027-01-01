"use client";

import {
  addSurah,
  finishReview,
  getMemorization,
  learnVerse,
  removeSurah,
} from "@/lib/memorization";
import { PROGRESS } from "@/lib/progress";
import { useProgress } from "./useProgress";
import { useToday } from "./useToday";

// The surahs someone is learning. today is null until the page is ready.
export function useMemorization() {
  const today = useToday();
  const [progress, setProgress] = useProgress(PROGRESS.memorization);

  return {
    today,
    ...getMemorization(progress, today),
    add: (number) => setProgress((old) => addSurah(old, number)),
    remove: (number) => setProgress((old) => removeSurah(old, number)),
    learnVerse: (number, verse) =>
      setProgress((old) => learnVerse(old, { number, verse, today })),
    finishReview: (number) => setProgress((old) => finishReview(old, { number, today })),
  };
}
