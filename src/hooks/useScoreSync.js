"use client";

import { useEffect, useEffectEvent } from "react";
import { DAILY_QUESTIONS, POINTS_PER_ANSWER } from "@/lib/quizRules";
import { getRamadanQuizDay } from "@/lib/ramadanQuiz";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { claimGuest } from "@/services/guest";
import { fetchMyScores } from "@/services/scores";
import { syncProgress } from "@/services/progressStore";
import { useAuth } from "./useAuth";
import { useDeeds } from "./useDeeds";
import { useExtraGames } from "./useExtraGames";
import { usePlayedDays } from "./usePlayedDays";
import { useQuizResults } from "./useQuizResults";
import { useSaveAnswers } from "./useSaveAnswers";
import { useToday } from "./useToday";

// Turns the account's rows into results like the ones on this device.
function toResults(scores) {
  const daily = {};
  const ramadan = {};
  const unfinished = [];
  scores.forEach(({ quiz, quizDate, playedOn, answered, correct }) => {
    const points = correct * POINTS_PER_ANSWER;
    const result = { correct, total: answered, points, isSaved: true };
    const isFinished = answered === DAILY_QUESTIONS;
    if (quiz === "normal") {
      if (isFinished) daily[quizDate] = result;
      else unfinished.push({ quiz: "daily", number: quizDate, day: playedOn, points });
      return;
    }
    const { season, day } = getRamadanQuizDay(quizDate);
    if (isFinished) ramadan[season] = { ...ramadan[season], [day]: { ...result, playedOn } };
    else unfinished.push({ quiz: season, number: day, day: playedOn, points });
  });
  return { daily, ramadan, unfinished };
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
  const { playedDays, keep } = usePlayedDays();
  const userId = user?.id;

  const bringAccount = useEffectEvent(async (isCurrent) => {
    const scores = await fetchMyScores().catch(() => null); // offline: keep what's here
    if (scores && isCurrent()) matchAccount(toResults(scores));
    await syncExtraGames(isCurrent);
    await syncDeeds(isCurrent);
    await syncProgress(userId, isCurrent);
  });

  const sync = useEffectEvent(async (isCurrent) => {
    await sendWaiting(today);
    if (!userId) return;
    await claimGuest();
    await bringAccount(isCurrent);
  });

  // Someone may have used another device while this page was in the background.
  const refresh = useEffectEvent(async (isCurrent) => {
    if (userId && document.visibilityState === "visible") await bringAccount(isCurrent);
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

  // Keeps each new day of the streak in the account, as soon as it is played.
  const keepDays = useEffectEvent(keep);
  const dayCount = playedDays.length;
  useEffect(() => {
    if (isReady && userId && dayCount > 0) keepDays();
  }, [isReady, userId, dayCount]);
}
