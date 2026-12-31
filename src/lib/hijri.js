import { addDays, toDayNumber } from "./dates";

// Uses the Umm al-Qura calendar, which is built into browsers.
// Local moon sightings can be a day earlier or later.
const formatter = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", {
  timeZone: "UTC",
  day: "numeric",
  month: "numeric",
  year: "numeric",
});

const MONTHS = [
  "Muharram",
  "Safar",
  "Rabi' al-Awwal",
  "Rabi' al-Thani",
  "Jumada al-Ula",
  "Jumada al-Akhirah",
  "Rajab",
  "Sha'ban",
  "Ramadan",
  "Shawwal",
  "Dhu al-Qa'dah",
  "Dhu al-Hijjah",
];

export const RAMADAN = 9;

// "2026-12-31" becomes { day: 22, month: 7, year: 1448, monthName: "Rajab" }.
export function getHijriDate(dateKey) {
  const parts = formatter.formatToParts(new Date(dateKey));
  const read = (type) => parseInt(parts.find((part) => part.type === type).value, 10);
  const month = read("month");
  return { day: read("day"), month, year: read("year"), monthName: MONTHS[month - 1] };
}

export function formatHijriDate(dateKey) {
  const { day, monthName, year } = getHijriDate(dateKey);
  return `${day} ${monthName} ${year}`;
}

// The Hijri month that contains the given day. start and next are ordinary dates.
export function getHijriMonth(dateKey) {
  const { day, ...month } = getHijriDate(dateKey);
  const start = addDays(dateKey, 1 - day);
  const length = getHijriDate(addDays(start, 29)).day === 30 ? 30 : 29;
  return { ...month, start, length, next: addDays(start, length) };
}

// Moves forward or back by a number of Hijri months.
export function shiftHijriMonth(dateKey, months) {
  let month = getHijriMonth(dateKey);
  for (let step = 0; step < Math.abs(months); step++) {
    month = getHijriMonth(months > 0 ? month.next : addDays(month.start, -1));
  }
  return month;
}

// Days left until Ramadan, or until Eid during Ramadan.
export function getCountdown(dateKey) {
  let month = getHijriMonth(dateKey);
  if (month.month === RAMADAN) {
    return { days: toDayNumber(month.next) - toDayNumber(dateKey), event: "Eid al-Fitr" };
  }
  while (month.month !== RAMADAN) month = getHijriMonth(month.next);
  return { days: toDayNumber(month.start) - toDayNumber(dateKey), event: "Ramadan" };
}
