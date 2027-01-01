import HADITHS from "@/data/hadith.json";
import { getAppUrl } from "./share";
import { toDayNumber } from "./dates";

// One hadith a day in turn. The Arabic is copied exactly from the collection named in each
// "source", so check it there before adding or changing one. Some are the first part of a longer hadith.

export const HADITH_INTRO = "The Prophet (ﷺ) said:";

export function getHadith(dateKey) {
  return HADITHS[toDayNumber(dateKey) % HADITHS.length];
}

export function getHadithsById(ids) {
  return HADITHS.filter(({ id }) => ids.includes(id));
}

// What the share sheet sends for a hadith.
export const getHadithShare = ({ arabic, text, source }) => ({
  heading: "Share hadith",
  title: "Hadith of the day",
  text: `${HADITH_INTRO}\n${arabic}\n"${text}" (${source})`,
  url: getAppUrl(),
  picture: {
    name: "hallaly-hadith",
    label: "Hadith of the day",
    intro: HADITH_INTRO,
    arabic,
    text: `“${text}”`,
    footnote: source,
  },
});
