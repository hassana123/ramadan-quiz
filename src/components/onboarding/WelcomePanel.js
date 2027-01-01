import Image from "next/image";
import prayerMat from "@/assets/onboarding/prayer-mat.png";
import ramadanKareem from "@/assets/onboarding/ramadan-kareem.svg";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

// The welcome message and the two ways in. It waits, hidden, until isVisible.
// Leave out onGetApp when the app can't be installed.
export function WelcomePanel({ isVisible, signInFailed, onContinueAsGuest, onGetApp }) {
  return (
    <div
      inert={!isVisible}
      className={cn(
        "flex flex-1 flex-col items-center justify-between text-center font-heading transition duration-700 motion-reduce:transition-none",
        isVisible ? "delay-300" : "translate-y-6 opacity-0",
      )}
    >
      <Image src={ramadanKareem} alt="Ramadan Kareem" loading="eager" className="h-14 w-auto shrink-0 short:h-12" />

      {/* Shrinks on short phones so the buttons stay in view. */}
      <div className="relative my-4 min-h-32 max-h-80 short:my-2 short:min-h-24 w-full flex-1">
        <Image src={prayerMat} alt="" fill loading="eager" sizes="316px" className="object-contain" />
      </div>

      <h2 className="text-[clamp(1.6rem,8.2vw,2.2rem)] leading-tight tracking-tight font-semibold">
        Welcome to
        <br />
        Hallaly Ramadan App!
      </h2>
      <p className="mt-4 short:mt-2 text-[0.95rem] leading-6 font-light">
        Daily quizzes, your Qur&apos;an goal, hadith and good deeds. All free to explore, with or
        without an account.
      </p>

      <div className="mt-8 w-full short:mt-5 font-sans">
        {signInFailed && (
          <p role="alert" className="mb-4 rounded-xl bg-mist p-3 text-sm text-ink">
            Sign-in didn&apos;t finish. Try again, or continue without an account.
          </p>
        )}
        <GoogleButton />
        <Button variant="link" className="mt-6 short:mt-4" onClick={onContinueAsGuest}>
          Continue without an account
        </Button>
        {onGetApp && (
          <button
            type="button"
            onClick={onGetApp}
            className="mx-auto mt-2 flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-medium text-mint focus-visible:outline-3 focus-visible:outline-star"
          >
            <Icon name="download" className="size-4.5" />
            Get the app
          </button>
        )}
      </div>
    </div>
  );
}
