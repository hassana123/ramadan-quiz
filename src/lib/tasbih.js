import library from "@/data/dhikr.json";

const find = (id) => library.find((dhikr) => dhikr.id === id);

// Said after each prayer: 33, 33 and 34 times, which makes 100.
export const AFTER_PRAYER = {
  id: "after-prayer",
  name: "After prayer",
  detail: "33, 33 and 34 times",
  phrases: [
    { ...find("subhanallah"), target: 33 },
    { ...find("alhamdulillah"), target: 33 },
    { ...find("allahu-akbar"), target: 34 },
  ],
};

// The wording and numbers come from the hadith or verse named in each "source".
// Only add one after checking it there.
export const GROUPS = [
  { title: "Praise and remembrance", list: library.filter(({ group }) => group === "praise") },
  { title: "Forgiveness and help", list: library.filter(({ group }) => group === "asking") },
];

export const TARGETS = [10, 33, 100, 1000];
export const MOST = 10000;
const DEFAULT_TARGET = 33;

// chosen: a dhikr's id. own: [{ id, name }] someone wrote. targets: { id: 100 } they set.
export const EMPTY_CHOICE = { chosen: AFTER_PRAYER.id, own: [], targets: {} };
export const EMPTY_DAY = { day: null, current: 0, counts: {}, total: 0 };

export function isTarget(number) {
  return Number.isInteger(number) && number >= 1 && number <= MOST;
}

export const hasArabic = (text) => /[\u0621-\u064a]/.test(text);

// The phrases to say for what someone chose. Only the after-prayer set has more than one.
export function getPhrases({ chosen, own, targets }) {
  const dhikr = find(chosen) ?? own.find(({ id }) => id === chosen);
  if (!dhikr) return AFTER_PRAYER.phrases;
  return [{ ...dhikr, target: targets[chosen] ?? dhikr.times ?? DEFAULT_TARGET }];
}

const getCount = (counts, phrase) => counts[phrase.id] ?? 0;

export const isDone = (counts, phrase) => getCount(counts, phrase) >= phrase.target;

export function countOne(state, phrases) {
  const phrase = phrases[state.current];
  // A tap on a full circle starts that phrase again.
  const next = isDone(state.counts, phrase) ? 1 : getCount(state.counts, phrase) + 1;
  const counts = { ...state.counts, [phrase.id]: next };
  const unfinished = phrases.findIndex((other) => !isDone(counts, other));
  const movesOn = isDone(counts, phrase) && unfinished !== -1;
  return {
    ...state,
    counts,
    current: movesOn ? unfinished : state.current,
    total: state.total + 1,
  };
}

export function undoOne(state, phrases) {
  // At zero, step back to the phrase before.
  const isEmpty = getCount(state.counts, phrases[state.current]) === 0;
  const current = isEmpty && state.current > 0 ? state.current - 1 : state.current;
  const { id } = phrases[current];
  if (!state.counts[id]) return state;
  return {
    ...state,
    current,
    counts: { ...state.counts, [id]: state.counts[id] - 1 },
    total: Math.max(0, state.total - 1),
  };
}

export function restart(state, phrases) {
  const cleared = Object.fromEntries(phrases.map(({ id }) => [id, 0]));
  return { ...state, current: 0, counts: { ...state.counts, ...cleared } };
}
