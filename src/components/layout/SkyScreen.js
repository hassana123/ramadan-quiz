"use client";

import Image from "next/image";
import moon from "@/assets/onboarding/moon.png";
import { MosqueArt } from "@/components/layout/MosqueArt";
import { useSky } from "@/hooks/useSky";
import { cn } from "@/lib/cn";
import { STARLIGHT, STARS } from "@/lib/sky";

const skies = {
  night: "from-night-top via-night-middle to-night-low",
  dawn: "from-dawn-top via-dawn-middle to-dawn-low",
  day: "from-day-top via-day-middle to-day-low",
  dusk: "from-dusk-top via-dusk-middle to-dusk-low",
};

function Stars({ brightness }) {
  return (
    <div className="absolute inset-0" style={{ opacity: brightness }}>
      {STARS.map(({ x, y, size }, index) => (
        <span
          key={index}
          className={cn(
            "absolute rounded-full bg-white/50",
            index % 3 === 0 && "motion-safe:animate-twinkle",
          )}
          style={{
            left: `${x * 100}%`,
            top: `${y * 100}%`,
            width: size,
            height: size,
            animationDelay: `${(index % 7) * -0.9}s`,
          }}
        />
      ))}
    </div>
  );
}

// A quiet scene for slow pages. The sky matches the time of day where the person is.
// hasMoon: shows the moon at the top right at night.
// sky: for a page that knows better than the clock, such as the prayer times.
export function SkyScreen({ hasMoon = false, sky: givenSky, className, children }) {
  const clockSky = useSky();
  const sky = givenSky ?? clockSky;

  return (
    <main
      className={cn(
        "relative isolate flex min-h-(--screen) flex-1 flex-col overflow-clip bg-linear-to-b from-0% via-65% to-95% text-white",
        skies[sky],
      )}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-(--screen)">
        <Stars brightness={STARLIGHT[sky]} />
        {hasMoon && sky === "night" && (
          <Image src={moon} alt="" loading="eager" className="absolute top-16 right-[8%] w-20 opacity-70" />
        )}
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <MosqueArt />
        <div className="absolute inset-x-0 bottom-0 h-36 bg-linear-to-t from-hill-dark to-transparent" />
      </div>
      <div className={cn("mx-auto flex w-full max-w-xl flex-1 flex-col px-4 pt-6 pb-8", className)}>
        {children}
      </div>
    </main>
  );
}
