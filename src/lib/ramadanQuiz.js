import { addDays, toDayNumber } from "./dates";
import { getHijriDate, getHijriMonth, RAMADAN, shiftHijriMonth } from "./hijri";

// The app's own title for each day, used until an admin saves another one.
// The questions are in data/ramadan-questions.json, in the same order.
export const RAMADAN_DAYS = [
  "Welcoming Ramadan",
  "Fasting in the Sunnah",
  "Purification",
  "The first revelation",
  "The story of Adam",
  "The story of Nuh",
  "Belief in Allah",
  "Salah",
  "Hud, Salih, Lut and Shu'ayb",
  "Ibrahim and his family",
  "The Prophet's daily life",
  "Surahs of the Qur'an",
  "Kindness",
  "The story of Yusuf",
  "Good character",
  "The Companions",
  "Badr and the early battles",
  "The story of Musa",
  "Women in Islam",
  "The life of the Prophet",
  "Laylat al-Qadr",
  "Remembrance of Allah",
  "Verses of the Qur'an",
  "Dawud and Sulaiman",
  "Isa and Maryam",
  "Angels and the Last Day",
  "Sincerity and knowledge",
  "Stories in the Qur'an",
  "Paradise",
  "Zakat, Hajj and good deeds",
];

// For testing before Ramadan. On in "npm run dev". A live site opens one day at a time,
// unless NEXT_PUBLIC_OPEN_ALL_DAYS is "true" there.
export const OPENS_ALL_DAYS =
  process.env.NODE_ENV === "development" || process.env.NEXT_PUBLIC_OPEN_ALL_DAYS === "true";

export function isRamadanDay(day) {
  return Number.isInteger(day) && day >= 1 && day <= RAMADAN_DAYS.length;
}

// Which Ramadan quiz opened on a date: { season: "1448", day: 12 }
// Day 30 can fall on Eid, so the month is taken from the day before.
export function getRamadanQuizDay(dateKey) {
  const isRamadan = getHijriDate(dateKey).month === RAMADAN;
  const { year, start } = getHijriMonth(isRamadan ? dateKey : addDays(dateKey, -1));
  return { season: String(year), day: toDayNumber(dateKey) - toDayNumber(start) + 1 };
}

// This Hijri year's Ramadan. Day 1 opens on its first day, and one more each day after that.
// All the days stay open after Ramadan, until the new Hijri year.
export function getRamadanSeason(dateKey) {
  const { day, month, year } = getHijriDate(dateKey);
  const { start } = shiftHijriMonth(dateKey, RAMADAN - month);
  let opened = 0;
  if (month === RAMADAN) opened = day;
  else if (month > RAMADAN) opened = RAMADAN_DAYS.length;

  return {
    // Scores from testing are kept apart, so Ramadan starts clean.
    name: opened > 0 ? String(year) : "test",
    today: month === RAMADAN ? day : null,
    openDays: OPENS_ALL_DAYS ? RAMADAN_DAYS.length : opened,
    getOpening: (number) => addDays(start, number - 1),
  };
}
