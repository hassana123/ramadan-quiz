"use client";

import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { useTravel } from "@/hooks/useTravel";

// Asks someone who has moved which place they want. prayers: from usePrayerTimes
// onChoosePlace opens the places. Without it, the prayer times page does that.
export function TravelNotice({ prayers, onChoosePlace }) {
  const { isAway, keepPlace } = useTravel(prayers);
  if (!isAway) return null;
  const { name } = prayers.place;

  return (
    <section
      aria-label="Your place"
      className="mt-3 w-full rounded-3xl border border-star/60 bg-hill-dark/85 p-4 text-left motion-safe:animate-appear"
    >
      <div className="flex gap-3">
        <Icon name="place" className="mt-0.5 size-6 shrink-0 text-star" />
        <div>
          <h2 className="font-heading text-lg leading-6 font-medium">Are you still in {name}?</h2>
          <p className="mt-1 text-sm leading-5.5 text-mint">
            It looks like you&apos;ve travelled. What you see here is still for {name}.
          </p>
        </div>
      </div>
      <div className="mt-3.5 flex flex-wrap gap-2.5">
        <Button
          variant="gold"
          className="flex-1 whitespace-nowrap text-sm"
          href={onChoosePlace ? undefined : "/prayers"}
          onClick={onChoosePlace}
        >
          Change place
        </Button>
        <Button variant="outline" className="flex-1 text-sm" onClick={keepPlace}>
          Keep {name}
        </Button>
      </div>
    </section>
  );
}
