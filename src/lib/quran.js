import quran from "@/data/quran.json";
import { getRamadanDay } from "./ramadan";

// Pages follow the standard 604-page Madinah mushaf.
export const PAGES = quran.pages.length;

export const SURAHS = quran.surahs;

export function getSurah(number) {
  return SURAHS.find((surah) => surah.number === number);
}

const simplify = (text) => text.toLowerCase().replace(/[^a-z0-9\u0621-\u064a]/g, "");

// Finds surahs by number, or by part of their English or Arabic name.
export function searchSurahs(text) {
  const wanted = simplify(text);
  return SURAHS.filter(
    ({ number, name, arabic }) =>
      String(number) === wanted ||
      simplify(name).includes(wanted) ||
      simplify(arabic).includes(wanted),
  );
}

// A verse's place in the whole Qur'an, from 1 to 6236. Audio files are named by it.
export function getVerseNumber(surahNumber, verse) {
  return SURAHS.slice(0, surahNumber - 1).reduce((sum, { verses }) => sum + verses, verse);
}

export const GOALS = [
  { id: "half", title: "Half the Qur'an", juz: 15, pagesPerDay: 10 },
  { id: "whole", title: "The whole Qur'an", juz: 30, pagesPerDay: 20 },
  { id: "twice", title: "The Qur'an twice", juz: 60, pagesPerDay: 40 },
];

export const DEFAULT_GOAL = "whole";
export const PRAYERS = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];

export function getGoal(id) {
  return GOALS.find((goal) => goal.id === id) ?? GOALS[1];
}

const juzs = quran.juzs.map((juz, index) => ({
  ...juz,
  endPage: (quran.juzs[index + 1]?.startPage ?? PAGES + 1) - 1,
}));

function getStatus(item, isReading, pagesRead) {
  if (item.endPage <= pagesRead) return "done";
  return isReading ? "reading" : "waiting";
}

// Works out where someone is, from how many pages they have read in total.
export function getQuranProgress(totalPages, goal) {
  const rounds = Math.floor(totalPages / PAGES);
  const pagesRead = totalPages % PAGES; // in this reading of the Qur'an
  const [surahNumber, verse] = quran.pages[pagesRead];
  const juzDone = juzs.filter(({ endPage }) => endPage <= pagesRead).length;
  const goalPages =
    goal.juz % 30 === 0 ? (goal.juz / 30) * PAGES : juzs[goal.juz - 1].endPage;

  return {
    percent: Math.min(100, Math.floor((totalPages / goalPages) * 100)),
    juzDone: rounds * 30 + juzDone,
    isFinished: totalPages >= goalPages,
    nextPage: pagesRead + 1,
    next: { juz: juzDone + 1, surah: quran.surahs[surahNumber - 1], verse },
    surahs: quran.surahs.map((surah) => ({
      ...surah,
      status: getStatus(surah, surah.number === surahNumber, pagesRead),
    })),
    juzs: juzs.map((juz) => ({
      ...juz,
      surahName: quran.surahs[juz.surah - 1].name,
      status: getStatus(juz, juz.number === juzDone + 1, pagesRead),
      share: Math.max(0, Math.min(1, (pagesRead - juz.startPage + 1) / (juz.endPage - juz.startPage + 1))),
    })),
  };
}

// A short line on how someone is doing against their goal.
export function getPaceMessage({ today, totalPages, goal, isFinished }) {
  if (isFinished) return "Masha Allah, you've reached your goal!";
  const day = getRamadanDay(today);
  if (!day) return `Read ${goal.pagesPerDay} pages a day in Ramadan. You can start early.`;
  const behind = goal.pagesPerDay * (day - 1) - totalPages;
  if (behind <= 0) return "You're on track to finish by the end of Ramadan.";
  return `${behind} ${behind === 1 ? "page" : "pages"} to catch up. Every page counts.`;
}
