import { formatShortDate } from "@/lib/dates";
import { cn } from "@/lib/cn";

const count = (number, { one, many }) => `${number.toLocaleString("en")} ${number === 1 ? one : many}`;

// A bar for each day, with the newest day last. Several lines are stacked, first one lowest.
// days: [{ day, players: 12 }]. lines: [{ key: "players", name, one, many, className }]
export function DayChart({ days, lines }) {
  const most = Math.max(...days.map((day) => lines.reduce((sum, { key }) => sum + day[key], 0)));
  const top = Math.max(4, Math.ceil(most / 4) * 4); // so the middle line is a whole number

  return (
    <>
      {lines.length > 1 && (
        <ul className="mb-6 flex gap-5 text-sm">
          {lines.map(({ key, name, className }) => (
            <li key={key} className="flex items-center gap-2">
              <span className={cn("size-3 rounded-[3px]", className)} />
              {name}
            </li>
          ))}
        </ul>
      )}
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
            {days.map(({ day, ...values }, index) => (
              <li key={day} className="relative z-1 flex-1">
                <button
                  type="button"
                  aria-label={`${formatShortDate(day)}: ${lines.map((line) => count(values[line.key], line)).join(", ")}`}
                  className="group flex size-full items-end justify-center rounded-md hover:bg-mist/40 focus-visible:bg-mist/40 focus-visible:outline-2 focus-visible:outline-star"
                >
                  <span className="flex h-full w-3/5 max-w-6 flex-col-reverse gap-0.5">
                    {lines
                      .filter(({ key }) => values[key] > 0)
                      .map(({ key, className }) => (
                        <span
                          key={key}
                          className={cn("shrink-0 last:rounded-t-[4px]", className)}
                          style={{ height: `${(values[key] / top) * 100}%` }}
                        />
                      ))}
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none absolute bottom-full z-10 mb-1 rounded-xl bg-night px-3 py-2 text-left text-xs whitespace-nowrap text-white opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100",
                      index < 3 && "left-0",
                      index > days.length - 4 && "right-0",
                    )}
                  >
                    {lines.map((line) => (
                      <strong key={line.key} className="block text-sm">
                        {count(values[line.key], line)}
                      </strong>
                    ))}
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
                    <span className="absolute left-1/2 transform-[translateX(-50%)] whitespace-nowrap">
                      {index === days.length - 1 ? "Today" : formatShortDate(day)}
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </>
  );
}
