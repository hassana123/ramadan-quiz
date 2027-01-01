import quran from "@/data/quran.json";
import { getSurah, PAGES } from "./quran";

export const DEFAULT_READER = { size: 100, font: "amiri", view: "arabic", paper: "white" };

// In percent of the usual size.
export const ARABIC_SIZES = [70, 85, 100, 115, 130, 150, 175];

// The fonts come from app/layout.js. Each one must have every mark of the Uthmani text.
// scale makes them look equally large. line is the height of a line, so marks never touch.
export const ARABIC_FONTS = [
  { value: "amiri", text: "Amiri", family: "--font-amiri-quran", scale: 1, line: 2.3 },
  { value: "scheherazade", text: "Scheherazade", family: "--font-scheherazade", scale: 1, line: 2 },
  { value: "naskh", text: "Noto Naskh", family: "--font-noto-naskh", scale: 1, line: 2.3 },
  { value: "lateef", text: "Lateef", family: "--font-lateef", scale: 1.3, line: 1.8 },
];

// The start of the Qur'an, as in public/quran-text, for trying out a font.
export const SAMPLE = "بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ";

// Sets the font and size of every "font-quran" text inside an element.
export function getArabicStyle({ font, size }) {
  const { family, scale, line } = ARABIC_FONTS.find(({ value }) => value === font);
  return {
    "--quran-font": `var(${family})`,
    "--quran-scale": (size / 100) * scale,
    "--quran-line": line,
  };
}

// Sizes used to have names. Anything unknown becomes the usual choice.
const OLD_SIZES = { small: 85, medium: 100, large: 130 };
export function readSettings(saved) {
  const settings = { ...DEFAULT_READER, ...saved };
  const size = OLD_SIZES[settings.size] ?? settings.size;
  return {
    ...settings,
    size: ARABIC_SIZES.includes(size) ? size : DEFAULT_READER.size,
    font: ARABIC_FONTS.some(({ value }) => value === settings.font) ? settings.font : DEFAULT_READER.font,
  };
}

export const PAPERS = [
  { value: "white", text: "White" },
  { value: "cream", text: "Cream" },
  { value: "night", text: "Night" },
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

// The page a verse is on.
export function getVersePage(surah, verse) {
  const next = quran.pages.findIndex(([first, from]) => first > surah || (first === surah && from > verse));
  return next === -1 ? PAGES : next;
}

// place: { surah, verse }. null after the last verse of the Qur'an.
export function getNextVerse({ surah, verse }) {
  if (verse < surah.verses) return { surah, verse: verse + 1 };
  const next = getSurah(surah.number + 1);
  return next ? { surah: next, verse: 1 } : null;
}

export function getVerseBefore({ surah, verse }) {
  if (verse > 1) return { surah, verse: verse - 1 };
  const before = getSurah(surah.number - 1);
  return before ? { surah: before, verse: before.verses } : { surah, verse };
}

export function getPageJuz(page) {
  return quran.juzs.filter(({ startPage }) => startPage <= page).at(-1).number;
}

// 12 becomes ١٢
export function toArabicDigits(number) {
  return String(number).replace(/\d/g, (digit) => String.fromCharCode(0x0660 + Number(digit)));
}
