import { getReciter } from "@/lib/listening";
import { getVerseNumber } from "@/lib/quran";

const loaded = new Map(); // surah number → its verses, so each file is fetched once

async function load(number) {
  const response = await fetch(`/quran-text/${number}.json`);
  if (!response.ok) throw new Error(`Surah ${number} didn't load`);
  const { verses } = await response.json();
  return verses;
}

// The text is part of the app, in public/quran-text. See LICENSE.txt there before changing it.
export function fetchSurahText(number) {
  if (!loaded.has(number)) {
    const verses = load(number);
    verses.catch(() => loaded.delete(number)); // so it can be tried again
    loaded.set(number, verses);
  }
  return loaded.get(number);
}

let meanings = null;

async function loadMeanings() {
  const response = await fetch("/quran-text/meanings.json");
  if (!response.ok) throw new Error("The meanings didn't load");
  const { verses } = await response.json();
  return verses;
}

// The meaning of every verse, for searching. Made by scripts/make-meanings.mjs.
// verses[surah - 1][verse - 1] is [meaning] or [meaning, notes]
export function fetchMeanings() {
  meanings ??= loadMeanings().catch((error) => {
    meanings = null; // so it can be tried again
    throw error;
  });
  return meanings;
}

// One verse, streamed from AlQuran Cloud. reciter: a value from RECITERS, or al-Husary without one.
export function getVerseAudioUrl(surahNumber, verse, reciter) {
  const { value, kbps } = getReciter(reciter);
  return `https://cdn.islamic.network/quran/audio/${kbps}/${value}/${getVerseNumber(surahNumber, verse)}.mp3`;
}
