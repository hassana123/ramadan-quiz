// Where to read more about a question, found from its source, such as "Quran 2:185".
// The first rule that matches is used. Add a new site by adding a rule here.
const SUNNAH_BOOKS = {
  bukhari: "bukhari",
  muslim: "muslim",
  "at-tirmidhi": "tirmidhi",
  "an-nasa'i": "nasai",
  "abu dawud": "abudawud",
};

const RULES = [
  {
    words: /HadeethEnc (\d+)/,
    build: ([, number]) => ({
      name: "Read the hadith on HadeethEnc",
      url: `https://hadeethenc.com/en/browse/hadith/${number}`,
    }),
  },
  {
    words: /Quran (\d+):(\d+)/,
    build: ([, surah, verse]) => ({
      name: `Read ${surah}:${verse} on Quran.com`,
      url: `https://quran.com/${surah}/${verse}`,
    }),
  },
  {
    words: /is surah (\d+)/,
    build: ([, surah]) => ({
      name: `Read surah ${surah} on Quran.com`,
      url: `https://quran.com/${surah}`,
    }),
  },
  {
    words: /(Bukhari|Muslim|At-Tirmidhi|An-Nasa'i|Abu Dawud) (\d+)/,
    build: ([, book, number]) => ({
      name: "Read the hadith on Sunnah.com",
      url: `https://sunnah.com/${SUNNAH_BOOKS[book.toLowerCase()]}:${number}`,
    }),
  },
  {
    words: /Islam Q&A (\d+)/,
    build: ([, number]) => ({
      name: "Read the answer on Islam Q&A",
      url: `https://islamqa.info/en/answers/${number}`,
    }),
  },
  {
    words: /IslamQA\.org (\d+)/,
    build: ([, number]) => ({
      name: "Read the answer on IslamQA.org",
      url: `https://islamqa.org/?p=${number}`,
    }),
  },
];

// { name, url }, or null when the source is a book that isn't online.
export function getLearnMore(source) {
  for (const { words, build } of RULES) {
    const found = (source ?? "").match(words);
    if (found) return build(found);
  }
  return null;
}

// What to read after a quiz, with the questions someone missed first.
// lessons: [{ id, question, source, isCorrect }], one for each question.
export function getReadingList(lessons) {
  return lessons
    .map((lesson) => ({ ...lesson, link: getLearnMore(lesson.source) }))
    .filter(({ link }) => link)
    .sort((a, b) => a.isCorrect - b.isCorrect);
}
