import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { Countdown } from "./Countdown";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function MonthButton({ label, icon, onClick }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={!onClick}
      onClick={onClick ?? undefined}
      className="grid size-11 place-items-center rounded-full hover:bg-mist focus-visible:outline-3 focus-visible:outline-night disabled:opacity-30"
    >
      <Icon name={icon} className="size-5" />
    </button>
  );
}

function Day({ day, english, label, isToday, isRamadan }) {
  return (
    <li
      aria-current={isToday ? "date" : undefined}
      className={cn(
        "flex flex-col items-center rounded-xl py-1",
        isRamadan && "bg-mist",
        isToday && "bg-night text-white",
      )}
    >
      <span className="sr-only">{label}</span>
      <span aria-hidden="true" className="leading-5 font-semibold">
        {day}
      </span>
      <span
        aria-hidden="true"
        className={cn("text-[0.6875rem] leading-4 whitespace-nowrap", isToday ? "text-star" : "text-ink/70")}
      >
        {english}
      </span>
    </li>
  );
}

export function HijriCalendar({
  title,
  englishTitle,
  isRamadan,
  emptyDays,
  days,
  countdown,
  showPrevious,
  showNext,
}) {
  return (
    <>
      <Countdown {...countdown} />
      <div className="p-3">
        <div className="flex items-center justify-between">
          <MonthButton label="Previous month" icon="left" onClick={showPrevious} />
          <div className="text-center" aria-live="polite">
            <p className="font-heading font-semibold">{title}</p>
            <p className="text-xs text-ink/70">{englishTitle}</p>
          </div>
          <MonthButton label="Next month" icon="right" onClick={showNext} />
        </div>
        <div aria-hidden="true" className="mt-2 grid grid-cols-7 gap-1 text-center text-xs text-ink/70">
          {WEEKDAYS.map((weekday) => (
            <span key={weekday}>{weekday}</span>
          ))}
        </div>
        <ol className="mt-1 grid min-h-68 grid-cols-7 content-start gap-1">
          {emptyDays > 0 && <li aria-hidden="true" style={{ gridColumn: `span ${emptyDays}` }} />}
          {days.map(({ key, ...day }) => (
            <Day key={key} isRamadan={isRamadan} {...day} />
          ))}
        </ol>
        <p className="mt-2 text-center text-xs text-ink/70">
          Local moon sightings may differ by a day.
        </p>
      </div>
    </>
  );
}
