// Helpers for showing a verse. They only decide how it is drawn. The words never change.

const LETTER = /[\u0621-\u064A\u0671]/;

// Splits a verse into words. Pause signs stay with the word before them.
export function splitVerse(text) {
  const words = [];
  let opening = ""; // a sign that comes before the first word, such as ۞
  for (const part of text.split(" ")) {
    if (LETTER.test(part)) {
      words.push(opening + part);
      opening = "";
    } else if (words.length > 0) {
      words[words.length - 1] += ` ${part}`;
    } else {
      opening += `${part} `;
    }
  }
  return words;
}

// How many words stay in view. level: 0 = all of them, 1 = the first half, 2 = none.
export function countShown(total, level) {
  if (level === 0) return total;
  return level === 1 ? Math.floor(total / 2) : 0;
}

// Tanzil marks its transliteration with <u> (a heavier or longer sound) and <b> (a letter that
// joins or drops when you pause). Returns words made of parts: [[{ text, isHeavy, isLight }]]
export function splitTransliteration(html) {
  const words = [[]];
  let isHeavy = false;
  let isLight = false;
  for (const piece of html.split(/(<\/?[ub]>)/i)) {
    const tag = piece.toLowerCase();
    if (tag === "<u>" || tag === "</u>") isHeavy = tag === "<u>";
    else if (tag === "<b>" || tag === "</b>") isLight = tag === "<b>";
    else {
      piece.split(" ").forEach((text, index) => {
        if (index > 0) words.push([]);
        if (text) words.at(-1).push({ text, isHeavy, isLight });
      });
    }
  }
  return words.filter((word) => word.length > 0);
}
