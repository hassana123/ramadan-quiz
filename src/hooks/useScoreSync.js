"use client";

import { useEffect, useEffectEvent } from "react";
import { POINTS_PER_ANSWER } from "@/lib/quizRules";
import { getRamadanQuizDay } from "@/lib/ramadanQuiz";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { claimGuest } from "@/services/guest";
import { fetchMyScores } from "@/services/scores";
import { syncProgress } from "@/services/progressStore";
import { useAuth } from "./useAuth";
import { useDeeds } from "./useDeeds";
import { useExtraGames } from "./useExtraGames";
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

// Sends answers that didn't get through. For an account, it also moves over the scores they
// got as a guest, and brings the account's scores, deeds and progress to this device.
// Runs when someone signs in or opens the app, and when their connection comes back.
export function useScoreSync() {
  const { user, isGuest } = useAuth();
  const today = useToday();
  const { matchAccount } = useQuizResults();
  const { sendWaiting } = useSaveAnswers();
  const { sync: syncExtraGames } = useExtraGames();
  const { sync: syncDeeds } = useDeeds();
  const userId = user?.id;

  const sync = useEffectEvent(async (isCurrent) => {
    await sendWaiting(today);
    if (!userId) return;
    await claimGuest();
    const scores = await fetchMyScores().catch(() => null); // offline: keep what's here
    if (scores && isCurrent()) matchAccount(toResults(scores));
    await syncExtraGames(isCurrent);
    await syncDeeds(isCurrent);
    await syncProgress(userId, isCurrent);
  });

  // Someone may have used another device while this page was in the background.
  const refresh = useEffectEvent(async (isCurrent) => {
    if (!userId || document.visibilityState !== "visible") return;
    await syncDeeds(isCurrent);
    await syncProgress(userId, isCurrent);
  });

  const isReady = Boolean((userId || isGuest) && isSupabaseConfigured && today);
  useEffect(() => {
    if (!isReady) return;
    let isMounted = true;
    const run = () => sync(() => isMounted);
    const comeBack = () => refresh(() => isMounted);
    run();
    document.addEventListener("visibilitychange", comeBack);
    window.addEventListener("online", run);
    return () => {
      isMounted = false;
      document.removeEventListener("visibilitychange", comeBack);
      window.removeEventListener("online", run);
    };
  }, [isReady, userId]);
}
