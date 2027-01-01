import { addDays } from "./dates";
import { getHijriMonth, RAMADAN, shiftHijriMonth } from "./hijri";

// days: { "2027-02-08": "fasted" }. In Ramadan a day is "fasted" or "missed". The rest of the
// year it is "madeup". owed: days from before someone used Hallaly.
export const EMPTY_FASTS = { days: {}, owed: 0 };
export const MOST_OWED = 999;

// This Ramadan, or the coming one. back: how many years before it.
export function getRamadan(today, back = 0) {
  let month = getHijriMonth(today);
  while (month.month !== RAMADAN) month = getHijriMonth(month.next);
  return back === 0 ? month : shiftHijriMonth(month.start, -12 * back);
}

export function getFastDays({ start, length }, { days }, today) {
  return Array.from({ length }, (_, index) => {
    const key = addDays(start, index);
    return { key, day: index + 1, state: days[key] ?? null, isToday: key === today, isAhead: key > today };
  });
}

const count = (days, state) => Object.values(days).filter((item) => item === state).length;

// made: how many were made up. left: how many there are still to do.
export function getDebt({ days, owed }) {
  const total = owed + count(days, "missed");
  const made = Math.min(total, count(days, "madeup"));
  return { total, made, left: total - made };
}

export const getMadeUpDays = ({ days }) =>
  Object.keys(days)
    .filter((day) => days[day] === "madeup")
    .sort()
    .reverse();

export const isInRamadan = (dateKey) => getHijriMonth(dateKey).month === RAMADAN;

// The lit part of the moon on a day of the month, as an SVG path around 0,0.
export function getMoonPath(day, radius) {
  const share = Math.min(Math.max(day, 2.4), 27.4) / 29.5; // the first and last stay visible
  const width = (Math.abs(Math.cos(2 * Math.PI * share)) * radius).toFixed(2);
  const isGrowing = share < 0.5;
  const isCrescent = share < 0.25 || share > 0.75;
  const outer = isGrowing ? 1 : 0;
  const inner = isCrescent ? 1 - outer : outer;
  return `M0 ${-radius}A${radius} ${radius} 0 0 ${outer} 0 ${radius}A${width} ${radius} 0 0 ${inner} 0 ${-radius}z`;
}
