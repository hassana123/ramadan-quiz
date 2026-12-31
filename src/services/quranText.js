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

// One verse read by Mahmoud Khalil al-Husary, streamed from AlQuran Cloud.
export function getVerseAudioUrl(surahNumber, verse) {
  return `https://cdn.islamic.network/quran/audio/64/ar.husary/${getVerseNumber(surahNumber, verse)}.mp3`;
}
