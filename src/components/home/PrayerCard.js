"use client";

import Link from "next/link";
import { SunMark } from "@/components/prayers/SunMark";
import { Icon } from "@/components/ui/Icon";
import { usePrayerTimes } from "@/hooks/usePrayerTimes";
import { useTravel } from "@/hooks/useTravel";
import { cn } from "@/lib/cn";
import { formatLeft, formatTime, TIMES } from "@/lib/prayerTimes";

const skies = {
  night: "from-night-top to-night-low",
  dawn: "from-dawn-top to-dawn-middle",
  day: "from-day-top to-day-middle",
  dusk: "from-dusk-top to-dusk-middle",
};
const box =
  "block min-h-31 rounded-3xl bg-linear-to-br px-4 pt-3.5 pb-3 text-white shadow-[0_8px_24px_rgb(11_58_27/0.18)] focus-visible:outline-3 focus-visible:outline-star";

const getFastText = ({ isFasting, left }) => `${isFasting ? "Iftar" : "Suhoor ends"} in ${formatLeft(left)}`;

// The next prayer, over the sky as it is now. It opens the prayer times.
export function PrayerCard() {
  const prayers = usePrayerTimes();
  const { isReady, place, moment } = prayers;
  const { isAway } = useTravel(prayers);
  if (!isReady) return <div className={cn(box, skies.night)} />;

  if (!place) {
    return (
      <Link href="/prayers" className={cn(box, skies.night, "flex items-center gap-4")}>
        <SunMark name="maghrib" className="size-11 shrink-0 text-star" />
        <span className="flex-1">
          <span className="block font-heading text-lg font-medium">Prayer times and Qibla</span>
          <span className="text-sm text-mint">Set your place to see when the next prayer is.</span>
        </span>
        <Icon name="right" className="size-5" />
      </Link>
    );
  }

  const { next, times, fast, sky } = moment;
  return (
    <Link href="/prayers" className={cn(box, skies[sky])}>
      <span className="flex items-baseline justify-between gap-3">
        <span className="font-heading text-lg font-medium">
          {next.name} in <span className="text-star tabular-nums">{formatLeft(next.left)}</span>
        </span>
        {isAway ? (
          <span className="truncate text-xs font-semibold text-star">Still in {place.name}?</span>
        ) : (
          <span className="truncate text-xs text-mint">{fast ? getFastText(fast) : place.name}</span>
        )}
      </span>
      <span className="mt-2.5 grid grid-cols-5 gap-1">
        {TIMES.filter(({ isPrayer }) => isPrayer).map(({ id, name }) => {
          const isNext = next.id === id;
          return (
            <span
              key={id}
              className={cn(
                "flex flex-col items-center rounded-2xl py-1.5 text-[0.6875rem] leading-4",
                isNext && "bg-white/18 font-semibold inset-ring inset-ring-star/70",
              )}
            >
              <SunMark name={id} className="mb-0.5 size-5.5 text-star" />
              {name}
              <span className="whitespace-nowrap tabular-nums">{formatTime(isNext ? next.time : times[id], place)}</span>
            </span>
          );
        })}
      </span>
    </Link>
  );
}
