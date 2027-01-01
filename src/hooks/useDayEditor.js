"use client";

import { useState } from "react";
import { getTopicGroups, pickQuestions, sortByLevel } from "@/lib/questionTopics";
import { RAMADAN_QUESTIONS } from "@/lib/quizRules";

const TITLE_MIN = 2;
export const TITLE_MAX = 60; // the database allows no more

// Changes one day before it is saved. admin comes from useAdminDays.
export function useDayEditor(admin, number) {
  const { questions, days, save, reset } = admin;
  const day = days[number - 1];
  const find = (ids) => questions.filter(({ id }) => ids.includes(id));

  const [title, setTitle] = useState(day.title);
  const [picked, setPicked] = useState(() => sortByLevel(find(day.questionIds)));
  const [topicId, setTopicId] = useState("");
  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const groups = getTopicGroups(questions);
  const topic = groups.flatMap(({ topics }) => topics).find(({ id }) => id === topicId);
  const usedOn = Object.fromEntries(
    days
      .filter((other) => other.day !== number)
      .flatMap((other) => other.questionIds.map((id) => [id, other.day])),
  );

  const ids = picked.map(({ id }) => id);
  const isChanged =
    title.trim() !== day.title || [...ids].sort().join() !== [...day.questionIds].sort().join();

  function fill() {
    const free = questions.filter((question) => topic.matches(question) && !(question.id in usedOn));
    const next = pickQuestions(free);
    setPicked(next);
    setTitle(topic.name);
    setMessage(
      next.length < RAMADAN_QUESTIONS
        ? `Only ${next.length} unused ${next.length === 1 ? "question fits" : "questions fit"} this topic. Add ${RAMADAN_QUESTIONS - next.length} more below.`
        : "",
    );
  }

  async function run(action, done, failed) {
    setIsSaving(true);
    setMessage("");
    try {
      await action();
      setMessage(done);
      return true;
    } catch {
      setMessage(failed);
      return false;
    } finally {
      setIsSaving(false);
    }
  }

  return {
    title,
    setTitle,
    picked,
    groups,
    topicId,
    setTopicId,
    fill,
    usedOn,
    available: questions.filter(
      (question) => !ids.includes(question.id) && (!topic || topic.matches(question)),
    ),
    add: (question) => setPicked(sortByLevel([...picked, question])),
    remove: (question) => setPicked(picked.filter(({ id }) => id !== question.id)),
    isFull: picked.length >= RAMADAN_QUESTIONS,
    isChanged,
    canSave:
      picked.length === RAMADAN_QUESTIONS && title.trim().length >= TITLE_MIN && !isSaving,
    isSaving,
    isChosen: day.isChosen,
    message,
    save: () =>
      run(
        () => save({ day: number, title: title.trim(), questionIds: ids }),
        `Day ${number} is saved.`,
        "We couldn't save this day. Please try again.",
      ),
    reset: () =>
      run(
        () => reset(number),
        "Back to the app's suggestion.",
        "We couldn't change this day. Please try again.",
      ),
  };
}
