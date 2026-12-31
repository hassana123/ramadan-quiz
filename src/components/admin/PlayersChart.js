import { formatShortDate } from "@/lib/dates";
import { cn } from "@/lib/cn";

const count = (number, one, many) => `${number.toLocaleString("en")} ${number === 1 ? one : many}`;

// How many people played each day. The newest day is the last bar.
// days: [{ day, players, quizzes }]
export function PlayersChart({ days }) {
  const most = Math.max(...days.map(({ players }) => players));
  const top = Math.max(4, Math.ceil(most / 4) * 4); // so the middle line is a whole number

  return (
    <div className="flex gap-3">
      <div aria-hidden="true" className="flex h-44 flex-col justify-between text-right text-xs text-muted tabular-nums">
        {[top, top / 2, 0].map((value) => (
          <span key={value} className="-my-2 leading-4">
            {value.toLocaleString("en")}
          </span>
        ))}
      </div>
      <div className="min-w-0 flex-1">
        <ol className="relative flex h-44 border-b border-line/60 before:absolute before:inset-x-0 before:top-0 before:border-t before:border-line/20 after:absolute after:inset-x-0 after:top-1/2 after:border-t after:border-line/20">
          {days.map(({ day, players, quizzes }, index) => (
            <li key={day} className="relative z-1 flex-1">
              <button
                type="button"
                aria-label={`${formatShortDate(day)}: ${count(players, "player", "players")}, ${count(quizzes, "quiz", "quizzes")}`}
                className="group flex size-full items-end justify-center rounded-md hover:bg-mist/40 focus-visible:bg-mist/40 focus-visible:outline-2 focus-visible:outline-star"
              >
                <span
                  className="w-3/5 max-w-6 rounded-t-[4px] bg-leaf-dark"
                  style={{ height: `${(players / top) * 100}%` }}
                />
                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute bottom-full z-10 mb-1 rounded-xl bg-night px-3 py-2 text-left text-xs whitespace-nowrap text-white opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100",
                    index < 3 && "left-0",
                    index > days.length - 4 && "right-0",
                  )}
                >
                  <strong className="block text-sm">{count(players, "player", "players")}</strong>
                  {formatShortDate(day)}
                </span>
              </button>
            </li>
          ))}
        </ol>
        <ol aria-hidden="true" className="mt-2 flex text-center text-xs text-muted">
          {days.map(({ day }, index) => {
            // Every third day has a label on small screens, counting back from today.
            const isShown = (days.length - 1 - index) % 3 === 0;
            return (
              <li key={day} className="relative h-4 flex-1">
                {isShown && (
                  <span className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap">
                    {index === days.length - 1 ? "Today" : formatShortDate(day)}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
