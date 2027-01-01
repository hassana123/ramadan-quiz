import { getSurah } from "./quran";
import { getVersePage } from "./reader";

export const SEARCH_IDEAS = ["Mercy", "Patience", "Parents", "Fasting", "Gratitude", "Hope", "Forgive", "Paradise"];
export const SHORTEST_SEARCH = 3;

// Small words say little about what someone is looking for.
const SMALL = new Set(["the", "and", "for", "with", "about", "that", "who", "what", "are", "from"]);

// ā becomes a, and everything that isn't a letter becomes a space.
const simplify = (text) =>
  text
    .normalize("NFD")
    .replace(/\[\d+\]/g, "")
    .replace(/[\u0300-\u036f‘’'ʿʾ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

export function getSearchWords(text) {
  const words = simplify(text).split(" ").filter((word) => word.length > 1);
  const useful = words.filter((word) => !SMALL.has(word));
  return useful.length > 0 ? useful : words;
}

// "2:255" is a place, not words.
function findPlace(text) {
  const [, surah, verse] = text.trim().match(/^(\d{1,3})\s*[:.]\s*(\d{1,3})$/) ?? [];
  const found = surah && getSurah(Number(surah));
  return found && Number(verse) >= 1 && Number(verse) <= found.verses ? [Number(surah), Number(verse)] : null;
}

const toResult = (surah, verse, [meaning, notes]) => ({
  id: `${surah}:${verse}`,
  surah: getSurah(surah),
  verse,
  page: getVersePage(surah, verse),
  meaning,
  notes,
});

// Makes the verses ready to search: [[" simple words ", surah, verse]]
export const makeIndex = (verses) =>
  verses.flatMap((list, surah) => list.map(([meaning], verse) => [` ${simplify(meaning)} `, surah + 1, verse + 1]));

// Every verse with all the words, each at the start of a word. Verses with the exact phrase come first.
export function searchMeanings({ index, verses }, text) {
  const get = (surah, verse) => toResult(surah, verse, verses[surah - 1][verse - 1]);
  const place = findPlace(text);
  if (place) return [get(...place)];

  const words = getSearchWords(text);
  if (words.join("").length < SHORTEST_SEARCH) return [];
  const phrase = ` ${simplify(text)}`;
  const found = index.filter(([simple]) => words.every((word) => simple.includes(` ${word}`)));
  const exact = found.filter(([simple]) => simple.includes(phrase));
  const others = found.filter(([simple]) => !simple.includes(phrase));
  return [...exact, ...others].map(([, surah, verse]) => get(surah, verse));
}

// Splits a meaning into parts, so the words someone looked for can be marked.
// Nothing is added or taken away: the parts joined together are the same text.
export function markWords(meaning, words) {
  return meaning.split(/([\s—–-]+)/).map((text) => {
    const simple = simplify(text);
    return { text, isMatch: simple !== "" && words.some((word) => simple.startsWith(word)) };
  });
}
