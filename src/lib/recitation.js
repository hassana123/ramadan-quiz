// Compares what the phone heard with the words of a verse. It checks words, not tajweed.
import { splitVerse } from "./verseText";

const DAGGER = "\u0670"; // the small alif of the Qur'an's spelling
const SHORT = 3; // words this short must match exactly
const CLOSE = 0.3; // how much of a longer word may differ
const MOST_JOINED = 5; // الٓمٓ is heard as three words: الف لام ميم

const LETTER_NAMES = {
  ا: "الف", ل: "لام", م: "ميم", ص: "صاد", ر: "را", ك: "كاف", ه: "ها", ي: "يا",
  ع: "عين", ط: "طا", س: "سين", ح: "حا", ق: "قاف", ن: "نون",
};

// Speech is written in everyday spelling, without vowel marks. This brings both to one form.
function simplify(text) {
  return text
    .replace(/[أإآٱ]/g, "ا")
    .replace(/[ىئ]/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ة/g, "ه")
    .replace(/[^ابتثجحخدذرزسشصضطظعغفقكلمنهوي]/g, "")
    .replace(/ا+/g, "ا");
}

// The ways a word of the Qur'an can be spelled in everyday Arabic.
function getSpellings(text) {
  const word = text.replace(/[\u0654\u06E6\u06E7]/g, "ي"); // small letters above the line
  const spellings = [
    simplify(text),
    simplify(word),
    simplify(word.replaceAll(DAGGER, "ا")),
    simplify(word.replace(/[وى]\u0670/g, "ا").replaceAll(DAGGER, "ا")),
  ];
  const letters = simplify(text);
  // Only the opening letters of a surah carry this sign and no vowels.
  if (/\u0653/.test(word) && !/[\u064B-\u0650\u0652]/.test(word)) {
    spellings.push(Array.from(letters, (letter) => LETTER_NAMES[letter]).join(""));
  }
  return [...new Set(spellings)];
}

function countEdits(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    const next = [i];
    for (let j = 1; j <= b.length; j += 1) {
      const change = row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1);
      next.push(Math.min(change, row[j] + 1, next[j - 1] + 1));
    }
    row = next;
  }
  return row[b.length];
}

function sounds(spellings, heard) {
  return spellings.some((spelling) => {
    if (spelling === heard) return true;
    const longest = Math.max(spelling.length, heard.length);
    const shortest = Math.min(spelling.length, heard.length);
    if (shortest <= SHORT || longest - shortest > longest * CLOSE) return false;
    return countEdits(spelling, heard) <= longest * CLOSE;
  });
}

const joinSpellings = (first, second) => first.flatMap((a) => second.map((b) => a + b));

// Returns one true or false for each word of the verse: was it heard, in the right order?
// Extra words, such as a repeated part or the basmala, are not held against anyone.
export function checkRecitation(verse, transcript) {
  const words = splitVerse(verse).map(getSpellings);
  const heard = transcript.split(/\s+/).map(simplify).filter(Boolean);
  const best = Array.from({ length: words.length + 2 }, () => new Array(heard.length + 1).fill(0));
  const step = words.map(() => new Array(heard.length).fill(null));

  for (let i = words.length - 1; i >= 0; i -= 1) {
    for (let j = heard.length - 1; j >= 0; j -= 1) {
      const options = [
        { score: best[i + 1][j], word: 1, heard: 0, isHeard: false },
        { score: best[i][j + 1], word: 0, heard: 1, isHeard: false },
      ];
      let joined = "";
      for (let size = 1; size <= MOST_JOINED && j + size <= heard.length; size += 1) {
        joined += heard[j + size - 1];
        if (sounds(words[i], joined)) {
          options.push({ score: 1 + best[i + 1][j + size], word: 1, heard: size, isHeard: true });
        }
      }
      if (i + 1 < words.length && joinSpellings(words[i], words[i + 1]).includes(heard[j])) {
        options.push({ score: 2 + best[i + 2][j + 1], word: 2, heard: 1, isHeard: true });
      }
      step[i][j] = options.reduce((a, b) => (b.score > a.score ? b : a));
      best[i][j] = step[i][j].score;
    }
  }

  const result = words.map(() => false);
  let i = 0;
  let j = 0;
  while (i < words.length && j < heard.length) {
    const move = step[i][j];
    if (move.isHeard) result.fill(true, i, i + move.word);
    i += move.word;
    j += move.heard;
  }
  return result;
}

const ALMOST = 0.75;

export function getVerdict(result) {
  const heard = result.filter(Boolean).length;
  if (heard === 0) return { title: "We couldn't hear the verse", text: "Try again, a little closer to your phone." };
  const text = `We heard ${heard} of ${result.length} words.`;
  if (heard === result.length) return { title: "Masha Allah, well done!", text: "We heard every word." };
  if (heard / result.length >= ALMOST) return { title: "Almost there", text };
  return { title: "Keep practising", text };
}
