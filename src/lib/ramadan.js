import { addDays } from "./dates";
import { getHijriDate, RAMADAN } from "./hijri";

// Returns 1 to 30, or null outside Ramadan.
export function getRamadanDay(dateKey) {
  const { day, month } = getHijriDate(dateKey);
  return month === RAMADAN ? day : null;
}

// Monday to Sunday around the given day, ready for <WeekStrip>.
// Shows Ramadan day numbers during Ramadan and calendar dates the rest of the year.
export function getWeek(dateKey, completedDays) {
  const mondayOffset = (new Date(dateKey).getUTCDay() + 6) % 7;

  return Array.from({ length: 7 }, (_, index) => {
    const key = addDays(dateKey, index - mondayOffset);
    const date = new Date(key);
    return {
      key,
      day: getRamadanDay(key) ?? date.getUTCDate(),
      weekday: date.toLocaleDateString("en", { timeZone: "UTC", weekday: "short" }),
      isDone: completedDays.includes(key),
      isToday: key === dateKey,
    };
  });
}

// "11 Ramadan" or "21 Rajab"
export function formatHijriDay(dateKey) {
  const { day, monthName } = getHijriDate(dateKey);
  return `${day} ${monthName}`;
}
