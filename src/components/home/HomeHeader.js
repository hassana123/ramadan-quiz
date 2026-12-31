import { HijriDate } from "@/components/calendar/HijriDate";
import { PointsBadge } from "@/components/quiz/PointsBadge";
import { WeekStrip } from "./WeekStrip";

export function HomeHeader({ name, today, points, week }) {
  return (
    <header className="w-full pt-8 pb-8">
      <p className="min-h-5 truncate text-sm font-medium text-mint uppercase">{name}</p>
      <h1 className="font-heading text-xl font-semibold">Assalamu alaikum!</h1>
      <div className="min-h-11">{today && <HijriDate today={today} />}</div>
      <div className="mt-1 mb-5">
        <PointsBadge points={points} />
      </div>
      <div className="min-h-22">
        <WeekStrip days={week} />
      </div>
    </header>
  );
}
