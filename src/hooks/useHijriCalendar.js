"use client";

import { useState } from "react";
import { addDays } from "@/lib/dates";
import { getCountdown, RAMADAN, shiftHijriMonth } from "@/lib/hijri";

const FURTHEST = 12; // months forward or back

const format = (dateKey, options) =>
  new Date(dateKey).toLocaleDateString("en-GB", { timeZone: "UTC", ...options });

// Everything the calendar shows, for a day written as "2026-12-31".
export function useHijriCalendar(today) {
  const [offset, setOffset] = useState(0);
  const month = shiftHijriMonth(today, offset);
  const last = addDays(month.next, -1);

  const days = Array.from({ length: month.length }, (_, index) => {
    const key = addDays(month.start, index);
    const isNewMonth = index === 0 || key.endsWith("-01");
    return {
      key,
      day: index + 1,
      english: format(key, isNewMonth ? { day: "numeric", month: "short" } : { day: "numeric" }),
      label: `${index + 1} ${month.monthName}, ${format(key, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}`,
      isToday: key === today,
    };
  });

  return {
    title: `${month.monthName} ${month.year}`,
    englishTitle: `${format(month.start, { month: "short", year: "numeric" })} – ${format(last, { month: "short", year: "numeric" })}`,
    isRamadan: month.month === RAMADAN,
    emptyDays: (new Date(month.start).getUTCDay() + 6) % 7, // weeks start on Monday
    days,
    countdown: getCountdown(today),
    showPrevious: offset > -FURTHEST ? () => setOffset(offset - 1) : null,
    showNext: offset < FURTHEST ? () => setOffset(offset + 1) : null,
    showToday: () => setOffset(0),
  };
}
