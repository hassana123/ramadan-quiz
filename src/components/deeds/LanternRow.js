import { formatHijriDay } from "@/lib/ramadan";
import { Lantern } from "./Lantern";

const getWeekday = (day, weekday) =>
  new Date(day).toLocaleDateString("en", { timeZone: "UTC", weekday });

// How far each lantern hangs down, so they follow the curve of the string.
const drops = ["pt-1", "pt-5", "pt-8", "pt-9", "pt-8", "pt-5", "pt-1"];

// The last seven days on a string of lanterns. Tap one to see its deed.
export function LanternRow({ days, selected, onSelect }) {
  return (
    <div className="relative">
      <svg
        viewBox="0 0 700 60"
        preserveAspectRatio="none"
        className="absolute inset-x-0 top-0 h-13 w-full"
        aria-hidden="true"
      >
        <path d="M0 4Q350 84 700 4" fill="none" strokeWidth="1.5" className="stroke-white/50" vectorEffect="non-scaling-stroke" />
      </svg>
      <ol className="grid grid-cols-7">
        {days.map(({ day, isDone, isToday }, index) => (
          <li key={day} className={drops[index]}>
            <button
              type="button"
              aria-pressed={day === selected}
              aria-label={`${isToday ? "Today" : getWeekday(day, "long")}, ${formatHijriDay(day)}, ${isDone ? "done" : "not done yet"}`}
              onClick={() => onSelect(day)}
              className="group flex w-full flex-col items-center gap-2 rounded-2xl pb-1 focus-visible:outline-3 focus-visible:outline-star"
            >
              <span
                className="origin-top motion-safe:animate-sway"
                style={{ animationDelay: `${index * -0.8}s` }}
              >
                <Lantern isLit={isDone} className="h-15 w-auto" />
              </span>
              <span
                className="rounded-full px-2 py-1 text-xs font-medium group-aria-pressed:bg-white group-aria-pressed:text-night"
              >
                {isToday ? "Today" : getWeekday(day, "short")}
              </span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
