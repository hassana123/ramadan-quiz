import "server-only";
import { getReadyQuestions } from "./questions";
import { getTopicGroups } from "./questionTopics";
import { DAILY_MIX, DAILY_QUESTIONS } from "./quizRules";
import { shuffle } from "./shuffle";

// ramadanDays: their questions are left out, so Ramadan's quizzes stay a surprise.
function getFreeQuestions(ramadanDays) {
  const taken = new Set(ramadanDays.flatMap(({ questionIds }) => questionIds));
  return getReadyQuestions().filter(({ id }) => !taken.has(id));
}

// Topics with enough questions for a whole quiz, in groups.
function getPlayableGroups(free) {
  const questions = free.map((question) => ({
    ...question,
    answer: question.options[question.correctOption],
    explanation: question.justification,
  }));
  return getTopicGroups(questions).map(({ title, topics }) => ({
    title,
    topics: topics.filter(({ count }) => count >= DAILY_QUESTIONS).map((topic) => ({
      ...topic,
      getQuestions: () => questions.filter(topic.matches),
    })),
  }));
}

// Some names in the question bank only make sense next to their subject. Players see these.
const CLEAR_NAMES = {
  "subject:Quran": "Qur'an",
  "topic:Daily life": "The Prophet's daily life",
  "topic:Remembrance": "Remembrance of Allah",
  "topic:Seerah": "Seerah (his life story)",
  "topic:Surahs": "Surahs of the Qur'an",
  "topic:Verses": "Verses of the Qur'an",
  "topic:Verses about him": "Verses about the Prophet",
};

// What players can choose from: [{ title, topics: [{ id, name, count }] }]
export function getQuizTopics(ramadanDays) {
  return getPlayableGroups(getFreeQuestions(ramadanDays)).map(({ title, topics }) => ({
    title,
    topics: topics.map(({ id, name, count }) => ({ id, name: CLEAR_NAMES[id] ?? name, count })),
  }));
}

// Questions for one game of the everyday quiz, at random: the usual mix of levels, then any
// level if a topic has too few. topicId is one from getQuizTopics, or null for everything.
// Gives null for a topic that doesn't exist.
export function getShuffledQuestions(ramadanDays, topicId = null) {
  let pool = getFreeQuestions(ramadanDays);
  if (topicId !== null) {
    const topics = getPlayableGroups(pool).flatMap((group) => group.topics);
    const topic = topics.find(({ id }) => id === topicId);
    if (!topic) return null;
    pool = topic.getQuestions();
  }
  const mixed = shuffle(pool);
  const picked = DAILY_MIX.flatMap(({ level, count }) =>
    mixed.filter((question) => question.level === level).slice(0, count),
  );
  const others = mixed.filter((question) => !picked.includes(question));
  return shuffle([...picked, ...others].slice(0, DAILY_QUESTIONS));
}

export function findQuestion(id) {
  return getReadyQuestions().find((question) => question.id === id);
}
