import quran from "@/data/quran.json";
import { getSurah, PAGES } from "./quran";

export const DEFAULT_READER = { size: "medium", view: "arabic" };

export const TEXT_SIZES = [
  { value: "small", text: "Small" },
  { value: "medium", text: "Medium" },
  { value: "large", text: "Large" },
];

export const VIEWS = [
  { value: "arabic", text: "Arabic only" },
  { value: "meaning", text: "With meaning" },
];

export function isPage(page) {
  return Number.isInteger(page) && page >= 1 && page <= PAGES;
}

// The parts of a page, one for each surah on it: [{ surah, from: 1, to: 7 }]
export function getPageSections(page) {
  const [firstSurah, firstVerse] = quran.pages[page - 1];
  const [endSurah, endVerse] = quran.pages[page] ?? [quran.surahs.length + 1, 1];
  const sections = [];
  for (let number = firstSurah; number <= endSurah; number += 1) {
    const from = number === firstSurah ? firstVerse : 1;
    const to = number === endSurah ? endVerse - 1 : getSurah(number)?.verses;
    if (to >= from) sections.push({ surah: getSurah(number), from, to });
  }
  return sections;
}

export function getPageJuz(page) {
  return quran.juzs.findLast(({ startPage }) => startPage <= page).number;
}

// 12 becomes ١٢
export function toArabicDigits(number) {
  return String(number).replace(/\d/g, (digit) => String.fromCharCode(0x0660 + Number(digit)));
}
