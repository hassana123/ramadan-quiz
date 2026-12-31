"use client";

import { useEffect, useState } from "react";
import { shuffle } from "@/lib/shuffle";
import { checkAnswer } from "@/services/quiz";
import { fetchRoomQuestion } from "@/services/rooms";
import { useNow } from "./useNow";

const RETRY_MS = 1000;

// The words of the question being played, and its countdowns. question comes from the room.
// Use it in a component with the question's id as its key, so each question starts fresh.
export function useRoomQuestion({ question, receivedAt }) {
  const [text, setText] = useState(null); // { question, options: [{ text, place }] }
  const [failures, setFailures] = useState(0);
  const [lesson, setLesson] = useState(null); // { explanation, source }
  const now = useNow();
  const { id, is_over: isOver } = question;
  const hasText = text !== null;

  // It loads during "Get ready", and is shown when the question opens.
  useEffect(() => {
    if (hasText) return;
    let isCurrent = true;
    const timer = setTimeout(
      () =>
        fetchRoomQuestion(id).then(
          (found) => {
            if (!isCurrent) return;
            const options = shuffle(found.options.map((option, place) => ({ text: option, place })));
            setText({ question: found.question, options });
          },
          () => isCurrent && setFailures((count) => count + 1),
        ),
      failures > 0 ? RETRY_MS : 0,
    );
    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [id, hasText, failures]);

  useEffect(() => {
    if (!isOver) return;
    let isCurrent = true;
    checkAnswer(id, null)
      .then((result) => isCurrent && setLesson(result))
      .catch(() => {}); // the right answer still shows, without the explanation
    return () => {
      isCurrent = false;
    };
  }, [id, isOver]);

  const countDown = (seconds) =>
    Math.max(0, Math.ceil(seconds - Math.max(0, now - receivedAt) / 1000));

  return {
    text,
    lesson,
    opensIn: countDown(question.opens_in),
    closesIn: Math.min(question.seconds, countDown(question.closes_in)),
    nextIn: countDown(question.next_in ?? 0),
  };
}
