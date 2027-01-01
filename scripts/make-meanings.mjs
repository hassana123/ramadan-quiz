// Makes public/quran-text/meanings.json, the one file that searching the Qur'an needs.
// Run it again after updating the files in public/quran-text: npm run quran:meanings
import { readFileSync, writeFileSync } from "node:fs";

const folder = new URL("../public/quran-text/", import.meta.url);
const read = (number) => JSON.parse(readFileSync(new URL(`${number}.json`, folder), "utf8"));
const surahs = Array.from({ length: 114 }, (_, index) => read(index + 1));

// Each verse is [meaning] or [meaning, notes], exactly as in the surah's own file.
const verses = surahs.map((surah) =>
  surah.verses.map(({ meaning, notes }) => (notes ? [meaning, notes] : [meaning])),
);
writeFileSync(new URL("meanings.json", folder), `${JSON.stringify({ credit: surahs[0].credit, verses })}\n`);
console.log(`Saved ${verses.flat().length} verses.`);
