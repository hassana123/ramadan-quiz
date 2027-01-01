import { cn } from "@/lib/cn";

const TALLEST = 64; // pixels

// The pages read on each day of this week. The line is the goal for a day.
export function WeekBars({ days, goal, streak }) {
  const most = Math.max(goal, ...days.map(({ pages }) => pages));
  const total = days.reduce((sum, { pages }) => sum + pages, 0);

  return (
    <section className="rounded-3xl border border-line/20 bg-white px-4 pt-4 pb-3 shadow-[0_6px_18px_rgb(11_58_27/0.06)]">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-heading font-medium">This week</h2>
        <p className="text-sm text-muted">
          {total} {total === 1 ? "page" : "pages"}
          {streak > 1 && ` · ${streak} days in a row`}
        </p>
      </div>
      <div className="relative mt-3">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 border-t border-dashed border-leaf/60"
          style={{ top: TALLEST * (1 - goal / most) }}
        />
        <ol className="flex gap-2">
          {days.map(({ key, weekday, isToday, pages }) => (
            <li key={key} className="min-w-0 flex-1 text-center">
              <div aria-hidden="true" className="flex items-end" style={{ height: TALLEST }}>
                <div
                  className={cn(
                    "w-full rounded-t-lg rounded-b-sm transition-all duration-500",
                    pages === 0 ? "bg-mist/70" : isToday ? "bg-linear-to-t from-gold to-star" : "bg-linear-to-t from-leaf-dark to-leaf",
                  )}
                  style={{ height: Math.max(4, (pages / most) * TALLEST) }}
                />
              </div>
              <p className={cn("mt-1.5 text-xs", isToday ? "font-bold text-night" : "text-muted")}>
                {weekday}
                <span className="sr-only">
                  : {pages} {pages === 1 ? "page" : "pages"}
                </span>
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
