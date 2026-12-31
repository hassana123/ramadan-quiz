"use client";

import { getRamadanSeason, OPENS_ALL_DAYS, RAMADAN_DAYS } from "@/lib/ramadanQuiz";
import { useQuizResults } from "./useQuizResults";
import { useToday } from "./useToday";

// The 30 Ramadan quizzes, and which are open. season is null while the page is loading.
export function useRamadanQuiz() {
  const dateKey = useToday();
  const { ramadan, daily } = useQuizResults();
  if (!dateKey) return { season: null, today: null, days: [], isOn: false };

  const { name, today, openDays, getOpening } = getRamadanSeason(dateKey);
  const results = ramadan[name] ?? {};
  const days = RAMADAN_DAYS.map((_, index) => {
    const number = index + 1;
    return {
      number,
      isOpen: number <= openDays,
      isToday: number === today,
      opensOn: getOpening(number),
      result: results[number], // undefined until it is played
    };
  });
  const played = days.filter(({ result }) => result);
  const waiting = days.filter(({ isOpen, result }) => isOpen && !result);
  const isOn = today !== null || OPENS_ALL_DAYS;

  return {
    season: name,
    today,
    days,
    doneCount: played.length,
    points: played.reduce((sum, { result }) => sum + result.points, 0),
    // The day to play next: today, or else the first one left. undefined when there is none.
    nextDay: (waiting.find(({ isToday }) => isToday) ?? waiting[0])?.number,
    isOn, // whether Ramadan's quiz takes the place of the everyday one
    isTest: OPENS_ALL_DAYS,
    // Whether today's quiz, of either kind, has been played.
    isDoneToday: Boolean(today ? days[today - 1].result : !isOn && daily[dateKey]),
  };
}
