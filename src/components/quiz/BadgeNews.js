"use client";

import { BadgeCoin } from "@/components/badges/BadgeCoin";
import { BadgeProgress } from "@/components/badges/BadgeProgress";
import { useBadges } from "@/hooks/useBadges";
import { getNewBadge } from "@/lib/badges";

// On the results screen: the badge this quiz has just earned, or how far the next one is.
export function BadgeNews({ gained }) {
  const { points, next, toNext } = useBadges();
  const badge = getNewBadge(points, gained);

  return (
    <div className="mt-5 rounded-2xl border border-white/25 bg-white/10 p-4 text-left">
      {badge ? (
        <div role="status" className="flex items-center gap-4">
          <BadgeCoin icon={badge.icon} isEarned className="size-14" />
          <p>
            <span className="block text-sm text-mint">New badge</span>
            <strong className="text-lg">{badge.name}</strong>
          </p>
        </div>
      ) : (
        <BadgeProgress points={points} next={next} toNext={toNext} />
      )}
    </div>
  );
}
