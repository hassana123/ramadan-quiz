import { RAMADAN_MIX, RAMADAN_QUESTIONS } from "./quizRules";
import { shuffle } from "./shuffle";

// A mood finds questions by the words in them.
const MOODS = [
  { name: "Gratitude", words: /\b(thank|grateful|gratitude|prais)/i },
  { name: "Patience", words: /\b(patien|persever|steadfast|hardship|endur)/i },
  { name: "Mercy and forgiveness", words: /\b(mercy|merciful|forgiv|pardon|repent)/i },
  { name: "Hope and reward", words: /\b(hope|reward|glad tidings|paradise)/i },
  { name: "Trust in Allah", words: /\b(trust|rely|relie|reliance|sufficient)/i },
  { name: "Giving", words: /\b(charit|zakat|generous|spend|feed|needy|orphan)/i },
  { name: "Family", words: /\b(mother|father|parent|famil|daughter|wife|wives)/i },
  { name: "Courage", words: /\b(brave|courage|battle|badr|uhud)/i },
];

const getText = ({ question, answer, explanation }) => `${question} ${answer} ${explanation}`;

// Everything a day can be about, in groups: [{ title, topics: [{ id, name, count, matches }] }]
export function getTopicGroups(questions) {
  const build = (prefix, name, matches) => ({
    id: `${prefix}:${name}`,
    name,
    matches,
    count: questions.filter(matches).length,
  });
  const unique = (key) => [...new Set(questions.map((question) => question[key]))];
  const subjects = unique("category");

  return [
    {
      title: "Moods",
      topics: MOODS.map(({ name, words }) => build("mood", name, (item) => words.test(getText(item)))),
    },
    {
      title: "Subjects",
      topics: subjects.map((name) => build("subject", name, (item) => item.category === name)),
    },
    {
      title: "Topics",
      topics: unique("topic")
        .filter((name) => !subjects.includes(name))
        .map((name) => build("topic", name, (item) => item.topic === name))
        .filter(({ count }) => count >= 5)
        .sort((a, b) => a.name.localeCompare(b.name)),
    },
  ];
}

export function searchQuestions(questions, text) {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  return questions.filter((question) => {
    const content = `${getText(question)} ${question.topic} ${question.source}`.toLowerCase();
    return words.every((word) => content.includes(word));
  });
}

const LEVELS = RAMADAN_MIX.map(({ level }) => level);
export const sortByLevel = (questions) =>
  [...questions].sort((a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level));

// Picks a day's questions at random: the usual mix of levels, then any level if there are too few.
export function pickQuestions(questions) {
  const mixed = shuffle(questions);
  const picked = RAMADAN_MIX.flatMap(({ level, count }) =>
    mixed.filter((question) => question.level === level).slice(0, count),
  );
  const others = mixed.filter((question) => !picked.includes(question));
  return sortByLevel([...picked, ...others].slice(0, RAMADAN_QUESTIONS));
}
