import Image from "next/image";
import moon from "@/assets/onboarding/moon.png";
import { Logo } from "@/components/ui/Logo";
import { cn } from "@/lib/cn";

// Older phones, such as the Galaxy S8, don't know Tailwind's translate-* and scale-* classes.
// So this centres with margins, and moves with the plain transform they all know.
const moves = "absolute inset-x-0 transition-all ease-in-out motion-reduce:transition-none";

const logoPlaces = {
  splash: "top-[calc(var(--screen)/2+73px)] transform-[translateY(-50%)]",
  logo: "top-[calc(var(--screen)/2)] transform-[translateY(-50%)]",
  welcome: "top-[57px] transform-[translateY(-50%)_scale(0.59)] short:top-[40px]",
};

// The logo starts under the moon, moves to the middle, then up to the top.
export function SplashLogo({ stage }) {
  return (
    <>
      <Image
        src={moon}
        alt=""
        loading="eager"
        className={cn(
          moves,
          "top-[calc(var(--screen)/2-23px)] mx-auto duration-500",
          stage === "splash"
            ? "transform-[translateY(-50%)]"
            : "transform-[translateY(-50%)_scale(0.75)] opacity-0",
        )}
      />
      <h1 className={cn(moves, "flex justify-center duration-700", logoPlaces[stage])}>
        <Logo className="w-[158px] max-w-none" />
      </h1>
    </>
  );
}
