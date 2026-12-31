"use client";

import { useEffect, useState } from "react";
import { fetchSurahText } from "@/services/quranText";

const LOADING = { status: "loading", texts: {} };

// The text of one or more surahs. status: "loading", "ready" or "failed"
// texts: { 112: [verses] }. nextNumbers are fetched quietly, ready for the next page.
export function useSurahTexts(numbers, nextNumbers = []) {
  const wanted = numbers.join();
  const upcoming = nextNumbers.join();
  const [result, setResult] = useState(LOADING);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isCurrent = true;
    const list = wanted.split(",").map(Number);
    Promise.all(list.map(fetchSurahText))
      .then((all) => ({
        status: "ready",
        texts: Object.fromEntries(list.map((number, index) => [number, all[index]])),
      }))
      .catch(() => ({ status: "failed", texts: {} }))
      .then((next) => {
        if (isCurrent) setResult({ ...next, wanted });
      });
    return () => {
      isCurrent = false;
    };
  }, [wanted, attempt]);

  useEffect(() => {
    if (upcoming) upcoming.split(",").forEach((number) => fetchSurahText(Number(number)).catch(() => {}));
  }, [upcoming]);

  function retry() {
    setResult(LOADING);
    setAttempt((count) => count + 1);
  }

  // Until the new text arrives, don't show the old one.
  return { ...(result.wanted === wanted ? result : LOADING), retry };
}
