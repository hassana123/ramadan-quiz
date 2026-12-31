import { getAppUrl } from "./share";
import { toDayNumber } from "./dates";

// The four hadith from the design, one a day in turn. A checked list for each day comes later.
const HADITHS = [
  {
    id: "ramadan-gates",
    text: "When Ramadan enters, the gates of Paradise are opened, the gates of Hellfire are closed, and the devils are chained.",
    source: "Sahih Bukhari & Muslim",
  },
  {
    id: "five-principles",
    text: "Islam is based on five principles.",
    source: "Sahih Bukhari",
  },
  {
    id: "faith-brother",
    text: "None of you will have faith till he wishes for his brother what he likes for himself.",
    source: "Sahih Bukhari",
  },
  {
    id: "tongue-hands",
    text: "A Muslim is the one who avoids harming Muslims with his tongue and hands.",
    source: "Sahih Bukhari",
  },
];

export const HADITH_INTRO = "The Prophet (ﷺ) said:";

export function getHadith(dateKey) {
  return HADITHS[toDayNumber(dateKey) % HADITHS.length];
}

export function getHadithsById(ids) {
  return HADITHS.filter(({ id }) => ids.includes(id));
}

// What the share sheet sends for a hadith.
export const getHadithShare = ({ text, source }) => ({
  heading: "Share hadith",
  title: "Hadith of the day",
  text: `${HADITH_INTRO} "${text}" (${source})`,
  url: getAppUrl(),
  picture: {
    name: "hallaly-hadith",
    label: "Hadith of the day",
    intro: HADITH_INTRO,
    text: `“${text}”`,
    footnote: source,
  },
});
