"use client";

import {
  addSurah,
  EMPTY_PROGRESS,
  finishReview,
  getMemorization,
  learnVerse,
  removeSurah,
} from "@/lib/memorization";
import { STORAGE_KEYS } from "@/lib/storageKeys";
import { useLocalStorage } from "./useLocalStorage";
import { useToday } from "./useToday";

// The surahs someone is learning, saved on this device. today is null until the page is ready.
export function useMemorization() {
  const today = useToday();
  const [progress, setProgress] = useLocalStorage(STORAGE_KEYS.memorization, EMPTY_PROGRESS);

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
