"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Icon } from "@/components/ui/Icon";
import { useHijriCalendar } from "@/hooks/useHijriCalendar";
import { formatHijriDate } from "@/lib/hijri";
import { HijriCalendar } from "./HijriCalendar";

// Today's Hijri date. Tap it to see the calendar.
export function HijriDate({ today }) {
  const calendar = useHijriCalendar(today);
  const [isOpen, setIsOpen] = useState(false);

  function close() {
    setIsOpen(false);
    calendar.showToday(); // so it opens on this month next time
  }

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setIsOpen(true)}
        className="-ml-1 flex min-h-11 w-fit cursor-pointer items-center gap-2 rounded-xl px-1 text-sm focus-visible:outline-3 focus-visible:outline-star"
      >
        <Icon name="calendar" className="size-5 text-star" />
        {formatHijriDate(today)}
        <span className="sr-only">, open calendar</span>
      </button>
      <Dialog isOpen={isOpen} onClose={close} label="Hijri calendar">
        <HijriCalendar {...calendar} />
        <div className="px-3 pb-3">
          <Button variant="plain" fullWidth onClick={close}>
            Close
          </Button>
        </div>
      </Dialog>
    </>
  );
}
