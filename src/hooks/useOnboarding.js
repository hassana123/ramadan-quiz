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
// Signed-in people, and guests with a name, go straight home after the splash.
// /?signin=1 opens the welcome screen directly, for guests who want an account.
export function useOnboarding() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const [guestName] = useLocalStorage(STORAGE_KEYS.guestName, "");
  const signin = useQueryParam("signin");
  const [isLeaving, setIsLeaving] = useState(false); // on the way to the username screen
  const step = useSteps(SPLASH_DURATIONS);

  const splashIsOver = step === SPLASH_DURATIONS.length;
  const goesHome = !isLeaving && (Boolean(user) || (guestName && !signin));
  const showsWelcome = !goesHome && (signin ? true : splashIsOver && !isLoading);

  useEffect(() => {
    if (goesHome && (splashIsOver || signin)) router.replace(HOME);
  }, [goesHome, splashIsOver, signin, router]);

  function continueAsGuest() {
    recordActivity("choose_guest");
    setIsLeaving(true);
    router.push(USERNAME);
  }

  return {
    stage: showsWelcome ? "welcome" : STAGES[Math.min(step, 1)],
    // False for someone who came here to sign in, so nothing gets in their way.
    offersInstall: showsWelcome && !signin,
    signInFailed: signin === "failed",
    continueAsGuest,
  };
}
