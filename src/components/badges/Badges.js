"use client";

import { NightScreen } from "@/components/layout/NightScreen";
import { TopBar } from "@/components/layout/TopBar";
import { Button } from "@/components/ui/Button";
import { useBadges } from "@/hooks/useBadges";
import { BadgeCoin } from "./BadgeCoin";
import { BadgeProgress } from "./BadgeProgress";

export function Badges() {
  const { points, badges, earnedCount, next, toNext } = useBadges();

  return (
    <NightScreen hasNav className="pt-6 pb-8 font-heading">
      <TopBar title="Badges" href="/menu" />
      <div className="mt-6 rounded-3xl border border-white/18 bg-white/12 p-5">
        <p className="text-sm text-mint">
          {earnedCount} of {badges.length} badges
        </p>
        <p className="mt-1 mb-4 text-2xl font-semibold tabular-nums">
          {points.toLocaleString("en")} quiz points
        </p>
        <BadgeProgress points={points} next={next} toNext={toNext} />
      </div>

      <ul className="mt-6 grid grid-cols-2 gap-3">
        {badges.map(({ name, points: needed, icon, isEarned }) => (
          <li
            key={name}
            className="flex flex-col items-center rounded-3xl border border-white/15 bg-white/8 px-3 py-5 text-center"
          >
            <BadgeCoin icon={icon} isEarned={isEarned} />
            <p className="mt-3 font-medium">{name}</p>
            <p className="mt-0.5 text-sm text-mint">
              {isEarned ? "Earned" : `${needed.toLocaleString("en")} points`}
            </p>
          </li>
        ))}
      </ul>

      <p className="mt-6 text-center text-sm leading-6 text-mint">
        Every quiz you finish adds to these points. Deeds and worship don&apos;t count here.
      </p>
      <Button href="/quiz" fullWidth className="mt-5">
        Play a quiz
      </Button>
    </NightScreen>
  );
}
