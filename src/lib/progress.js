import { EMPTY_FASTS } from "./fasting";
import { EMPTY_PROGRESS } from "./memorization";
import { DEFAULT_GOAL } from "./quran";
import { STORAGE_KEYS } from "./storageKeys";
import { EMPTY_CHOICE, EMPTY_DAY } from "./tasbih";

// What an account keeps of someone's worship, and the days they played. Each kind is saved as many small items, such as
// "page:2027-02-08", so two devices only meet when they change the same one.
// toItems and fromItems turn what the app uses into items and back. An item that is null was
// removed. merge(base, mine, theirs) settles an item that changed here and on another device:
// base is what both started from.

const withPrefix = (items, prefix) =>
  Object.entries(items)
    .filter(([item, value]) => item.startsWith(prefix) && value !== null)
    .map(([item, value]) => [item.slice(prefix.length), value]);

const addPrefix = (prefix, entries) => entries.map(([name, value]) => [prefix + name, value]);

// Both changes count: 5 pages here and 3 there make 8.
const addUp = (base, mine, theirs) => Math.max(0, (theirs ?? 0) + (mine ?? 0) - (base ?? 0));

// The newest choice wins. Without a base it was made before this device saw the account's own
// choice, for example as a guest, so the account's stays.
const choose = (base, mine, theirs) => (base === null && theirs !== null ? theirs : mine);

const later = (first, second) => ((first ?? "") > (second ?? "") ? first : second);

const quran = {
  name: "quran",
  key: STORAGE_KEYS.quran,
  empty: { goal: DEFAULT_GOAL, pages: {}, plan: null }, // pages: { "2027-02-08": 20 }, plan: see khatm.js
  toItems: ({ goal, pages, plan }) =>
    Object.fromEntries([
      ...(plan ? [["plan", plan]] : []),
      ...(goal === DEFAULT_GOAL ? [] : [["goal", goal]]),
      ...addPrefix("page:", Object.entries(pages)),
    ]),
  fromItems: (items) => ({
    goal: items.goal ?? DEFAULT_GOAL,
    plan: items.plan ?? null,
    pages: Object.fromEntries(withPrefix(items, "page:")),
  }),
  merge: (item, ...versions) => (item.startsWith("page:") ? addUp(...versions) : choose(...versions)),
};

// A surah is never taken off once something is learned, on any device.
function mergeSurah(mine, theirs) {
  if (!theirs) return mine;
  if (!mine) return theirs.learned.length > 0 ? theirs : null;
  return {
    order: theirs.order,
    learned: [...new Set([...mine.learned, ...theirs.learned])].sort((a, b) => a - b),
    reviewedOn: later(mine.reviewedOn, theirs.reviewedOn) ?? null,
  };
}

const memorization = {
  name: "memorization",
  key: STORAGE_KEYS.memorization,
  empty: EMPTY_PROGRESS,
  toItems: ({ surahs, days }) =>
    Object.fromEntries([
      ...surahs.map(({ number, learned, reviewedOn }, order) => [
        `surah:${number}`,
        { order, learned, reviewedOn: reviewedOn ?? null },
      ]),
      ...days.map((day) => [`day:${day}`, true]),
    ]),
  fromItems: (items) => ({
    surahs: withPrefix(items, "surah:")
      .map(([number, surah]) => ({ number: Number(number), ...surah }))
      .sort((a, b) => a.order - b.order || a.number - b.number)
      .map(({ number, learned, reviewedOn }) => ({ number, learned, reviewedOn })),
    days: withPrefix(items, "day:").map(([day]) => day),
  }),
  merge: (item, base, mine, theirs) =>
    item.startsWith("surah:") ? mergeSurah(mine, theirs) : true,
};

// The dhikr someone chose, wrote, and how often they say each one.
const dhikr = {
  name: "dhikr",
  key: STORAGE_KEYS.dhikrChoice,
  empty: EMPTY_CHOICE,
  toItems: ({ chosen, own, targets }) =>
    Object.fromEntries([
      ...(chosen === EMPTY_CHOICE.chosen ? [] : [["chosen", chosen]]),
      ...own.map(({ id, name }) => [`own:${id}`, name]),
      ...addPrefix("target:", Object.entries(targets)),
    ]),
  fromItems: (items) => ({
    chosen: items.chosen ?? EMPTY_CHOICE.chosen,
    // The ids hold the time they were made, so this is the order they were added in.
    own: withPrefix(items, "own:")
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.id.localeCompare(b.id)),
    targets: Object.fromEntries(withPrefix(items, "target:")),
  }),
  merge: (item, ...versions) => choose(...versions),
};

// Today's counts. Only the newest day is kept.
function mergeDay(base, mine, theirs) {
  if (!mine || !theirs || mine.day !== theirs.day) {
    return later(mine?.day, theirs?.day) === mine?.day ? mine : theirs;
  }
  const from = base?.day === mine.day ? base : EMPTY_DAY;
  const ids = [...new Set([...Object.keys(mine.counts), ...Object.keys(theirs.counts)])];
  return {
    ...mine,
    counts: Object.fromEntries(
      ids.map((id) => [id, addUp(from.counts[id], mine.counts[id], theirs.counts[id])]),
    ),
    total: addUp(from.total, mine.total, theirs.total),
  };
}

const dhikrToday = {
  name: "dhikr-today",
  key: STORAGE_KEYS.dhikrToday,
  empty: EMPTY_DAY,
  toItems: (state) => (state.day ? { today: state } : {}),
  fromItems: ({ today }) => today ?? EMPTY_DAY,
  merge: (item, ...versions) => mergeDay(...versions),
};

const hadith = {
  name: "hadith",
  key: STORAGE_KEYS.savedHadith,
  empty: [],
  toItems: (ids) => Object.fromEntries(ids.map((id) => [id, true])),
  fromItems: (items) => withPrefix(items, "").map(([id]) => id),
  merge: (item, base, mine) => mine,
};

// The days someone played a quiz, for their streak. A day is never taken off.
const quizDays = {
  name: "quiz-days",
  key: STORAGE_KEYS.quizDays,
  empty: [],
  toItems: (days) => Object.fromEntries(days.map((day) => [day, true])),
  fromItems: (items) => withPrefix(items, "").map(([day]) => day),
  merge: () => true,
};

// Each day's fast, and the days someone owed before they used Hallaly.
const fasting = {
  name: "fasting",
  key: STORAGE_KEYS.fasting,
  empty: EMPTY_FASTS,
  toItems: ({ days, owed }) =>
    Object.fromEntries([...(owed === 0 ? [] : [["owed", owed]]), ...addPrefix("day:", Object.entries(days))]),
  fromItems: (items) => ({
    days: Object.fromEntries(withPrefix(items, "day:")),
    owed: items.owed ?? 0,
  }),
  merge: (item, ...versions) => choose(...versions),
};

// Verses someone marked, such as "2:255", and when.
const bookmarks = {
  name: "bookmarks",
  key: STORAGE_KEYS.bookmarks,
  empty: {},
  toItems: (verses) => verses,
  fromItems: (items) => Object.fromEntries(withPrefix(items, "")),
  merge: (item, base, mine) => mine,
};

const duas = { ...hadith, name: "duas", key: STORAGE_KEYS.savedDuas };

export const PROGRESS = {
  quran,
  memorization,
  dhikr,
  dhikrToday,
  hadith,
  quizDays,
  fasting,
  bookmarks,
  duas,
};

// Whether two saved values are the same. The database may put their parts in another order.
export function isSame(first, second) {
  if (first === second) return true;
  if (!first || !second || typeof first !== "object" || typeof second !== "object") return false;
  const keys = Object.keys(first);
  return (
    keys.length === Object.keys(second).length && keys.every((key) => isSame(first[key], second[key]))
  );
}

// What an item becomes when this device's change meets what the account has now.
export function settle(kind, item, { base, mine, theirs }) {
  if (isSame(mine, theirs) || isSame(base, theirs)) return mine;
  return kind.merge(item, base, mine, theirs);
}
