"use client";

import { Button } from "@/components/ui/Button";
import { Switch } from "@/components/ui/Switch";
import { useRamadanDates } from "@/hooks/useRamadanDates";
import { formatShortDate } from "@/lib/dates";
import { LoadState } from "./LoadState";
import { Panel } from "./Panel";

const LENGTHS = [29, 30].map((value) => ({ value, text: `${value} days` }));
const SHIFTS = { "-1": "A day before the calendar", 0: "The same as the calendar", 1: "A day after the calendar" };

const choices = "w-full [&>button]:px-2";

// Moves Ramadan to when the moon was sighted. year: the Hijri year
export function MoonDates({ year }) {
  const dates = useRamadanDates(year);
  const { status, isChanged } = dates;

  return (
    <Panel
      title="When the moon is sighted"
      text="Changes the quiz days, fasting, suhoor and iftar for everyone."
      className="mb-6"
    >
      {dates.starts ? (
        <>
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <p className="mb-2 text-sm font-medium">First day of Ramadan</p>
              <Switch
                label="First day of Ramadan"
                tone="page"
                options={dates.starts.map((value) => ({ value, text: formatShortDate(value) }))}
                value={dates.start}
                onChange={dates.setStart}
                className={choices}
              />
              <p className="mt-2 text-sm text-muted">{SHIFTS[dates.shift]}</p>
            </div>
            <div>
              <p className="mb-2 text-sm font-medium">Ramadan lasts</p>
              <Switch
                label="Ramadan lasts"
                tone="page"
                options={LENGTHS}
                value={dates.length}
                onChange={dates.setLength}
                className={choices}
              />
              <p className="mt-2 text-sm text-muted">Eid al-Fitr is on {formatShortDate(dates.eid)}</p>
            </div>
          </div>
          {isChanged && (
            <Button variant="leaf" className="mt-5 max-sm:w-full" isLoading={status === "saving"} onClick={dates.save}>
              {status === "saving" ? "Saving..." : "Save for everyone"}
            </Button>
          )}
          {status === "not-saved" && (
            <p role="alert" className="mt-3 text-sm text-error">
              That wasn&apos;t saved. Check your connection and try again.
            </p>
          )}
        </>
      ) : (
        <LoadState status={status === "failed" ? "not-set-up" : status} onRetry={dates.retry} />
      )}
    </Panel>
  );
}
