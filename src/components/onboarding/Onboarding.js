"use client";

import { InstallSheet } from "@/components/install/InstallSheet";
import { NightScreen } from "@/components/layout/NightScreen";
import { useInstall } from "@/hooks/useInstall";
import { useOnboarding } from "@/hooks/useOnboarding";
import { OnboardingArt } from "./OnboardingArt";
import { SplashLogo } from "./SplashLogo";
import { WelcomePanel } from "./WelcomePanel";

export function Onboarding() {
  const { stage, offersInstall, signInFailed, continueAsGuest } = useOnboarding();
  const install = useInstall({ opensByItself: offersInstall });

  return (
    <NightScreen art={<OnboardingArt stage={stage} />} className="pt-[90px] pb-10 short:pt-16 short:pb-4">
      <SplashLogo stage={stage} />
      <WelcomePanel
        isVisible={stage === "welcome"}
        signInFailed={signInFailed}
        onContinueAsGuest={continueAsGuest}
        onGetApp={install.way ? install.open : undefined}
      />
      <InstallSheet {...install.sheet} />
    </NightScreen>
  );
}
