import { getNextVerse } from "./reader";

// All from AlQuran Cloud, one file for each verse. kbps: the smallest size they have.
export const RECITERS = [
  { value: "ar.husary", name: "Mahmoud Khalil al-Husary", text: "al-Husary", kbps: 64 },
  { value: "ar.alafasy", name: "Mishary Rashid Alafasy", text: "Alafasy", kbps: 64 },
  { value: "ar.abdulbasitmurattal", name: "Abdul Basit Abdus-Samad", text: "Abdul Basit", kbps: 64 },
  { value: "ar.minshawi", name: "Mohamed Siddiq al-Minshawi", text: "al-Minshawi", kbps: 128 },
  { value: "ar.abdurrahmaansudais", name: "Abdur-Rahman as-Sudais", text: "as-Sudais", kbps: 64 },
  { value: "ar.mahermuaiqly", name: "Maher al-Muaiqly", text: "al-Muaiqly", kbps: 64 },
  { value: "ar.shaatree", name: "Abu Bakr ash-Shatri", text: "ash-Shatri", kbps: 64 },
  { value: "ar.hudhaify", name: "Ali al-Hudhaify", text: "al-Hudhaify", kbps: 64 },
];

export const getReciter = (value) => RECITERS.find((reciter) => reciter.value === value) ?? RECITERS[0];

export const SPEEDS = [0.75, 1, 1.25, 1.5].map((value) => ({ value, text: `${value}x` }));

// What happens at the end of a surah.
export const ENDINGS = [
  { value: "next", text: "Next surah" },
  { value: "repeat", text: "Repeat" },
  { value: "stop", text: "Stop" },
];

export const SLEEP_TIMES = [0, 15, 30, 60].map((value) => ({ value, text: value ? `${value} min` : "Off" }));

export const DEFAULT_LISTENING = { reciter: RECITERS[0].value, speed: 1, ending: "next" };

// The verse to play after this one, or null to stop. place: { surah, verse }
export function getVerseAfter(place, ending) {
  if (place.verse < place.surah.verses || ending === "next") return getNextVerse(place);
  return ending === "repeat" ? { surah: place.surah, verse: 1 } : null;
}
