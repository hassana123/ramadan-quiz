import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { SheetTitle } from "@/components/ui/SheetTitle";
import { formatShortDate } from "@/lib/dates";

// day: the one someone tapped, or null
export function DaySheet({ day, onClose, onMark }) {
  function choose(state) {
    onMark(day.key, state);
    onClose();
  }

  return (
    <Dialog isOpen={Boolean(day)} onClose={onClose} label="Mark a day" place="sheet">
      {day && (
        <div className="px-4 pt-5 pb-8">
          <SheetTitle onClose={onClose}>{day.day} Ramadan</SheetTitle>
          <p className="mb-5 text-sm text-muted">{formatShortDate(day.key)}</p>
          <div className="space-y-3">
            <Button variant="gold" fullWidth className="min-h-14 rounded-3xl!" onClick={() => choose("fasted")}>
              I fasted
            </Button>
            <Button variant="plain" fullWidth className="min-h-14 rounded-3xl!" onClick={() => choose("missed")}>
              I missed it, to make up later
            </Button>
            {day.state && (
              <Button variant="link" fullWidth className="text-sm text-link normal-case" onClick={() => choose(null)}>
                Clear this day
              </Button>
            )}
          </div>
        </div>
      )}
    </Dialog>
  );
}
