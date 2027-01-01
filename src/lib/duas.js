import { groups, duas } from "@/data/duas.json";
import { getAppUrl } from "./share";

// The Arabic comes from Tanzil (the Qur'an) and from published copies of Hisn al-Muslim. Check it
// against the source named in each dua before changing anything.

// false: only admins see the duas, so they can be checked first. Change it to true to open them
// to everyone.
export const DUAS_ARE_CHECKED = false;

const byId = Object.fromEntries(duas.map((dua) => [dua.id, dua]));

export const DUA_GROUPS = groups.map((group) => ({ ...group, duas: group.duas.map((id) => byId[id]) }));
export const getDuaGroup = (id) => DUA_GROUPS.find((group) => group.id === id);
export const getDuasById = (ids) => duas.filter(({ id }) => ids.includes(id));

// The duas that fit this moment. hour: 0 to 23. fast: from getPrayerMoment, or null.
const HOUR = 3_600_000;
export function getDuaMoment(hour, fast) {
  if (fast?.isFasting && fast.left < HOUR) return "fasting";
  if (hour >= 4 && hour < 12) return "morning";
  if (hour >= 15 && hour < 21) return "evening";
  return hour >= 21 || hour < 4 ? "sleep" : "worry";
}

export const getDuaShare = ({ title, arabic, transliteration, meaning, source }) => ({
  heading: "Share this dua",
  title,
  text: `${title}\n${arabic}\n${transliteration}\n"${meaning}" (${source})`,
  url: getAppUrl(),
  picture: { name: "hallaly-dua", label: title, arabic, text: `“${meaning}”`, footnote: source },
});
