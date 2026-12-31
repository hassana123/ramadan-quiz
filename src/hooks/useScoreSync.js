"use client";

import { useEffect, useEffectEvent } from "react";
import { POINTS_PER_ANSWER } from "@/lib/quizRules";
import { getRamadanQuizDay } from "@/lib/ramadanQuiz";
import { fetchMyScores } from "@/services/scores";
import { useAuth } from "./useAuth";
import { useQuizResults } from "./useQuizResults";
import { useSaveAnswers } from "./useSaveAnswers";
import { useToday } from "./useToday";

// Turns the account's rows into results like the ones on this device.
function toResults(scores) {
  const daily = {};
  const ramadan = {};
  scores
    .filter(({ answered }) => answered === 10)
    .forEach(({ quiz, quizDate, playedOn, answered, correct }) => {
      const points = correct * POINTS_PER_ANSWER;
      const result = { correct, total: answered, points, isSaved: true };
      if (quiz === "normal") {
        daily[quizDate] = result;
      } else {
        const { season, day } = getRamadanQuizDay(quizDate);
        ramadan[season] = { ...ramadan[season], [day]: { ...result, playedOn } };
      }
    });
  return { daily, ramadan };
}

// Sends answers that didn't get through, then brings the account's scores to this device.
// Runs when someone signs in or opens the app, and when their connection comes back.
export function useScoreSync() {
  const { user } = useAuth();
  const today = useToday();
  const { matchAccount } = useQuizResults();
  const { sendWaiting } = useSaveAnswers();
  const userId = user?.id;

  const sync = useEffectEvent(async (isCurrent) => {
    await sendWaiting(today);
    const scores = await fetchMyScores().catch(() => null); // offline: keep what's here
    if (scores && isCurrent()) matchAccount(toResults(scores));
  });

  const isReady = Boolean(userId && today);
  useEffect(() => {
    if (!isReady) return;
    let isMounted = true;
    const run = () => sync(() => isMounted);
    run();
    window.addEventListener("online", run);
    return () => {
      isMounted = false;
      window.removeEventListener("online", run);
    };
  }, [isReady, userId]);
}
