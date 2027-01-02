import { addDays, toDayNumber } from "./dates";

// Uses the Umm al-Qura calendar, which is built into browsers. The moon can be sighted a day
// earlier or later, so admins can move Ramadan: see setRamadans.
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

// The month of the built-in calendar that a day is in. number goes up by one each month.
function getUsualMonth(dateKey) {
  const parts = formatter.formatToParts(new Date(dateKey));
  const read = (type) => parseInt(parts.find((part) => part.type === type).value, 10);
  return { number: read("year") * 12 + read("month") - 1, start: addDays(dateKey, 1 - read("day")) };
}

// The months that begin on another day than in the built-in calendar: { 17384: "2027-02-09" }
let movedStarts = {};

const MIDDLE = 15; // days from the start of a month that are always inside it
const LONGEST = 30;
const SHORTEST = 29;
const fitLength = (days) => Math.min(LONGEST, Math.max(SHORTEST, days));

// Moves Ramadan to where an admin put it: { 1448: { start: "2027-02-09", length: 30 } }
// length can be null, for the usual one. Every month has 29 or 30 days, so the months next to
// Ramadan move too when they have to.
export function setRamadans(ramadans) {
  const starts = {};
  Object.values(ramadans).forEach(({ start, length }) => {
    const ramadan = getUsualMonth(addDays(start, MIDDLE));
    const shawwal = getUsualMonth(addDays(ramadan.start, LONGEST + MIDDLE));
    const end = addDays(start, length ?? toDayNumber(shawwal.start) - toDayNumber(ramadan.start));
    starts[ramadan.number] = start;
    starts[shawwal.number] = end;

    const move = (from, edge, way) => {
      const month = getUsualMonth(addDays(from.start, way > 0 ? LONGEST + MIDDLE : -MIDDLE));
      const gap = Math.abs(toDayNumber(month.start) - toDayNumber(edge));
      if (gap === fitLength(gap)) return;
      starts[month.number] = addDays(edge, way * fitLength(gap));
      move(month, starts[month.number], way);
    };
    move(ramadan, start, -1);
    move(shawwal, end, 1);
  });
  movedStarts = starts;
}

const getStart = ({ number, start }) => movedStarts[number] ?? start;

// "2026-12-31" becomes { day: 22, month: 7, year: 1448, monthName: "Rajab" }.
export function getHijriDate(dateKey) {
  let month = getUsualMonth(dateKey);
  if (dateKey < getStart(month)) month = getUsualMonth(addDays(month.start, -MIDDLE));
  const next = { number: month.number + 1, start: "9999-12-31" };
  if (dateKey >= getStart(next)) month = next;
  const index = month.number % 12;
  return {
    day: toDayNumber(dateKey) - toDayNumber(getStart(month)) + 1,
    month: index + 1,
    year: Math.floor(month.number / 12),
    monthName: MONTHS[index],
  };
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
