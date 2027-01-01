"use client";

import { Icon } from "@/components/ui/Icon";
import { useHijriCalendar } from "@/hooks/useHijriCalendar";
import { useHoverPopover } from "@/hooks/useHoverPopover";
import { formatHijriDate } from "@/lib/hijri";
import { HijriCalendar } from "./HijriCalendar";

// Today's Hijri date. Hover, tap or press Enter to see the calendar.
export function HijriDate({ today }) {
  const calendar = useHijriCalendar(today);
  const { areaProps, popoverProps } = useHoverPopover({ onClose: calendar.showToday });

  return (
    <div className="w-fit" {...areaProps}>
      <button
        type="button"
        popoverTarget="hijri-calendar"
        popoverTargetAction="show"
        className="-ml-1 flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-1 text-sm [anchor-name:--hijri-date] focus-visible:outline-3 focus-visible:outline-star"
      >
        <Icon name="calendar" className="size-5 text-star" />
        {formatHijriDate(today)}
        <span className="sr-only">, open calendar</span>
      </button>
      {/* Older browsers show it in the middle of the screen instead of under the button. */}
      <div
        id="hijri-calendar"
        role="dialog"
        aria-label="Hijri calendar"
        className="max-h-[calc(var(--screen)-1rem)] w-[min(21rem,calc(100vw-2rem))] overflow-y-auto rounded-3xl border border-line/30 bg-page text-ink shadow-xl supports-[position-area:bottom]:inset-auto supports-[position-area:bottom]:m-0 supports-[position-area:bottom]:[position-anchor:--hijri-date] supports-[position-area:bottom]:[position-area:bottom_span-right]"
        {...popoverProps}
      >
        <HijriCalendar {...calendar} />
      </div>
    </div>
  );
}
