"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { STORAGE_KEYS } from "@/lib/storageKeys";
import { recordActivity } from "@/services/activity";
import { useAuth } from "./useAuth";
import { useLocalStorage } from "./useLocalStorage";
import { useQueryParam } from "./useQueryParam";
import { useSteps } from "./useSteps";

// How long the full splash and then the logo alone stay on screen, in milliseconds.
const SPLASH_DURATIONS = [1800, 900];
const STAGES = ["splash", "logo", "welcome"];
const HOME = "/home";
const USERNAME = "/username";

// Decides which part of the onboarding to show.
// People who have been here before go straight home after the splash.
// /?signin=1 opens the welcome screen directly, for guests who want an account.
export function useOnboarding() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const [isDone, setIsDone] = useLocalStorage(STORAGE_KEYS.onboarded, false);
  const signin = useQueryParam("signin");
  const [isLeaving, setIsLeaving] = useState(false); // on the way to the username screen
  const step = useSteps(SPLASH_DURATIONS);

  const splashIsOver = step === SPLASH_DURATIONS.length;
  const goesHome = !isLeaving && (Boolean(user) || (isDone && !signin));
  const showsWelcome = !goesHome && (signin ? true : splashIsOver && !isLoading);

  useEffect(() => {
    if (user) setIsDone(true);
  }, [user, setIsDone]);

  useEffect(() => {
    if (goesHome && (splashIsOver || signin)) router.replace(HOME);
  }, [goesHome, splashIsOver, signin, router]);

  function continueAsGuest() {
    recordActivity("choose_guest");
    setIsLeaving(true);
    setIsDone(true);
    router.push(USERNAME);
  }

  return {
    stage: showsWelcome ? "welcome" : STAGES[Math.min(step, 1)],
    signInFailed: signin === "failed",
    continueAsGuest,
  };
}
