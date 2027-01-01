import { cn } from "@/lib/cn";
import { formatTime, TIMES } from "@/lib/prayerTimes";
import { SunMark } from "./SunMark";

export function PrayerList({ times, next, now, place }) {
  return (
    <ol className="rounded-[28px] border border-white/20 bg-hill-dark/55 p-1.5">
      {TIMES.map(({ id, name, isPrayer }) => {
        const isNext = !next.isTomorrow && next.id === id;
        const hasPassed = times[id] <= now;
        return (
          <li
            key={id}
            aria-current={isNext ? "time" : undefined}
            className={cn(
              "flex items-center gap-3.5 rounded-[22px] px-4",
              isPrayer ? "min-h-12.5" : "min-h-9 text-sm text-mint",
              isNext && "bg-star text-night",
              hasPassed && "opacity-60",
            )}
          >
            <SunMark name={id} className={cn(isPrayer ? "size-6" : "size-5", !isNext && "text-star")} />
            <span className={cn("flex-1", isPrayer && "font-heading font-medium")}>{name}</span>
            <span className={cn("tabular-nums", isPrayer && "font-semibold")}>{formatTime(times[id], place)}</span>
          </li>
        );
      })}
    </ol>
  );
}
