import { formatShortDate } from "@/lib/dates";

// How a Ramadan day looks on the path and in the calendar: "today", "done", "open" or "locked".
export function getDayLook({ isOpen, isToday, result }) {
  if (!isOpen) return "locked";
  if (result) return "done";
  return isToday ? "today" : "open";
}

export const dayIcons = { today: "star", done: "check", open: "play", locked: "lock" };

// Read out by screen readers.
export function getDayLabel({ number, isOpen, isToday, opensOn, result }) {
  const name = isToday ? `Day ${number}, today` : `Day ${number}`;
  if (!isOpen) return `${name}, opens on ${formatShortDate(opensOn)}`;
  return result ? `${name}, done, ${result.correct} of ${result.total} right` : name;
}
