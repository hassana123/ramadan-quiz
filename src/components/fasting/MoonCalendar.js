import { cn } from "@/lib/cn";
import { Moon } from "./Moon";

const words = { fasted: "fasted", missed: "missed" };

// One Ramadan as its thirty moons, from the first crescent to the last.
export function MoonCalendar({ days, onOpen }) {
  return (
    <ol className="grid grid-cols-6 gap-x-1 gap-y-1.5">
      {days.map((item) => {
        const { key, day, state, isToday, isAhead } = item;
        return (
          <li key={key}>
            <button
              type="button"
              disabled={isAhead}
              aria-label={`${day} Ramadan${isToday ? ", today" : ""}: ${words[state] ?? "not marked"}`}
              onClick={() => onOpen(item)}
              className={cn(
                "flex w-full flex-col items-center rounded-2xl pt-1 pb-1.5 text-xs tabular-nums focus-visible:outline-3 focus-visible:outline-star",
                isToday && "bg-white/14 font-bold inset-ring inset-ring-star",
                isAhead && "opacity-55",
              )}
            >
              <Moon day={day} state={state} className="w-full max-w-11" />
              {day}
            </button>
          </li>
        );
      })}
    </ol>
  );
}
