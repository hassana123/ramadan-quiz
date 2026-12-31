import Image from "next/image";
import moon from "@/assets/onboarding/moon.png";
import { Logo } from "@/components/ui/Logo";
import { cn } from "@/lib/cn";

const moves = "absolute left-1/2 -translate-x-1/2 -translate-y-1/2 transition-all ease-in-out motion-reduce:transition-none";

const logoPlaces = {
  splash: "top-[calc(50dvh+73px)]",
  logo: "top-[50dvh]",
  welcome: "top-[57px] scale-[0.59]",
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
          "top-[calc(50dvh-23px)] duration-500",
          stage !== "splash" && "scale-75 opacity-0",
        )}
      />
      <h1 className={cn(moves, "duration-700", logoPlaces[stage])}>
        <Logo className="w-[158px] max-w-none" />
      </h1>
    </>
  );
}
