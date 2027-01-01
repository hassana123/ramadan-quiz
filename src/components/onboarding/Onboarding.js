"use client";

import { NightScreen } from "@/components/layout/NightScreen";
import { useOnboarding } from "@/hooks/useOnboarding";
import { OnboardingArt } from "./OnboardingArt";
import { SplashLogo } from "./SplashLogo";
import { WelcomePanel } from "./WelcomePanel";

export function Onboarding() {
  const { stage, signInFailed, continueAsGuest } = useOnboarding();

  return (
    <NightScreen art={<OnboardingArt stage={stage} />} className="pt-[90px] pb-10 short:pt-16 short:pb-4">
      <SplashLogo stage={stage} />
      <WelcomePanel
        isVisible={stage === "welcome"}
        signInFailed={signInFailed}
        onContinueAsGuest={continueAsGuest}
      />
    </NightScreen>
  );
}
