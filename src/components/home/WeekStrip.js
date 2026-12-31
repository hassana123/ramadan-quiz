import { cn } from "@/lib/cn";

// days: [{ key: "2027-02-19", day: 12, weekday: "Thu", isDone: true, isToday: true }]
export function WeekStrip({ days }) {
  return (
    <ol className="grid grid-cols-7 gap-1.5">
      {days.map(({ key, day, weekday, isDone, isToday }) => (
        <li
          key={key}
          aria-current={isToday ? "date" : undefined}
          className={cn(
            "flex flex-col items-center gap-1 rounded-xl border py-2",
            isToday ? "border-night bg-night text-white" : "border-line/20 bg-white text-ink",
          )}
        >
          <span className="text-xs">{weekday}</span>
          <strong className="text-lg">{day}</strong>
          <span
            aria-hidden="true"
            className={cn(
              "size-1.5 rounded-full",
              isDone ? "bg-leaf" : isToday ? "bg-star" : "bg-line/40",
            )}
          />
          {isDone && <span className="sr-only">Completed</span>}
        </li>
      ))}
    </ol>
  );
}
