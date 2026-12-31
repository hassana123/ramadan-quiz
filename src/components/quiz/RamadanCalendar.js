import { Dialog } from "@/components/ui/Dialog";
import { Icon } from "@/components/ui/Icon";
import { SheetTitle } from "@/components/ui/SheetTitle";
import { cn } from "@/lib/cn";
import { dayIcons, getDayLabel, getDayLook } from "./dayLooks";

const colors = {
  today: "bg-night text-white",
  done: "bg-selected text-correct-dark",
  open: "bg-white text-ink border border-line/50",
  locked: "bg-line/10 text-muted",
};

// All 30 days at once, on a white sheet.
export function RamadanCalendar({ isOpen, onClose, days, doneCount, selected, onSelect }) {
  return (
    <Dialog isOpen={isOpen} onClose={onClose} label="All the days" place="sheet">
      <div className="px-4 pt-6 pb-8">
        <SheetTitle onClose={onClose}>All the days</SheetTitle>
        <p className="mt-1 text-sm text-muted">
          {doneCount} of {days.length} done
        </p>
        <div aria-hidden="true" className="mt-3 h-2 overflow-hidden rounded-full bg-mist">
          <div
            className="h-full rounded-full bg-leaf-dark"
            style={{ width: `${(doneCount / days.length) * 100}%` }}
          />
        </div>
        <ol className="mt-5 grid grid-cols-5 gap-2.5">
          {days.map((day) => {
            const look = getDayLook(day);
            return (
              <li key={day.number}>
                <button
                  type="button"
                  aria-label={getDayLabel(day)}
                  aria-pressed={day.number === selected}
                  onClick={() => onSelect(day.number)}
                  className={cn(
                    "flex h-15 w-full flex-col items-center justify-center gap-1 rounded-2xl font-heading font-medium tabular-nums focus-visible:outline-3 focus-visible:outline-star aria-pressed:ring-2 aria-pressed:ring-star",
                    colors[look],
                  )}
                >
                  {day.number}
                  <Icon name={dayIcons[look]} className="size-3.5 [stroke-width:2.4]" />
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </Dialog>
  );
}
