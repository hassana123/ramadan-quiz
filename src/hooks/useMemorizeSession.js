"use client";

import { useState } from "react";
import { getNextToLearn, getSession } from "@/lib/memorization";
import { useMemorization } from "./useMemorization";

const LAST_LEVEL = 2;

// One sitting with a surah, verse by verse. Render it only once today is known.
export function useMemorizeSession(surah, wantsReview) {
  const { surahs, learnVerse, finishReview } = useMemorization();
  const learned = surahs.find(({ number }) => number === surah.number)?.learned ?? [];
  const [{ verses, start, isReview }, setSession] = useState(() =>
    getSession(surah, learned, wantsReview),
  );
  const [position, setPosition] = useState(start);
  const [isFinished, setIsFinished] = useState(false);
  // How much is hidden: 0 = nothing, 1 = half, 2 = everything.
  // Verses someone knows start half hidden. New ones start in full.
  const getFirstLevel = (index) => (isReview || learned.includes(verses[index]) ? 1 : 0);
  const [level, setLevel] = useState(() => getFirstLevel(start));
  const [isRevealed, setIsRevealed] = useState(false);

  function show(nextLevel) {
    setLevel(nextLevel);
    setIsRevealed(false);
  }

  function goTo(index) {
    setPosition(index);
    show(getFirstLevel(index));
  }

  function know() {
    if (isReview) {
      if (position < verses.length - 1) goTo(position + 1);
      else {
        finishReview(surah.number);
        setIsFinished(true);
      }
      return;
    }
    learnVerse(surah.number, verses[position]);
    const next = getNextToLearn(verses, learned, position);
    if (next === -1) setIsFinished(true);
    else goTo(next);
  }

  function restart() {
    setSession(getSession(surah, learned, true));
    setIsFinished(false);
    setPosition(0);
    show(1);
  }

  return {
    verses,
    position,
    verse: verses[position],
    learned,
    level,
    isRevealed,
    isFinished,
    isSurahDone: learned.length >= surah.verses,
    isDone: (verse, index) => (isReview ? index < position : learned.includes(verse)),
    goTo,
    setLevel: show,
    know,
    practise: () => show(Math.min(level + 1, LAST_LEVEL)),
    toggleReveal: () => setIsRevealed(!isRevealed),
    restart,
  };
}
