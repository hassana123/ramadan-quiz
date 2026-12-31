import Image from "next/image";
import mosque from "@/assets/onboarding/mosque.svg";
import skyLeft from "@/assets/onboarding/sky-left.png";
import skyRight from "@/assets/onboarding/sky-right.png";
import { cn } from "@/lib/cn";
import { Lanterns } from "./Lanterns";

const moves = "absolute top-0 transition duration-1000 ease-out motion-reduce:transition-none";

// The clouds, lanterns and mosque behind the onboarding. stage comes from useOnboarding.
export function OnboardingArt({ stage }) {
  const isSplash = stage === "splash";
  const isWelcome = stage === "welcome";

  return (
    <>
      <Image
        src={skyLeft}
        alt=""
        loading="eager"
        className={cn(moves, "left-0", !isSplash && "-translate-x-1/2 opacity-0")}
      />
      <Image
        src={skyRight}
        alt=""
        loading="eager"
        className={cn(moves, "right-0", !isSplash && "translate-x-1/2 opacity-0")}
      />
      <Lanterns isVisible={isWelcome} />
      <div
        className={cn(
          "absolute inset-x-0 bottom-0 h-[206px] bg-bottom bg-repeat-x transition-opacity duration-1000",
          isWelcome && "opacity-40",
        )}
        style={{ backgroundImage: `url(${mosque.src})`, backgroundSize: "430px 206px" }}
      />
    </>
  );
}
