"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { POINTS_PER_ANSWER, SECONDS_BEFORE_NEXT, SECONDS_PER_QUESTION } from "@/lib/quizRules";
import { shuffle } from "@/lib/shuffle";
import { recordActivity } from "@/services/activity";
import { checkAnswer } from "@/services/quiz";
import { useCountdown } from "./useCountdown";
import { usePlayedDays } from "./usePlayedDays";

// Puts the options in a new order each time. place is where they really belong.
function mixOptions(questions) {
  return questions.map((question) => ({ ...question, options: shuffle(question.options) }));
}

const addPlaces = ({ options, ...question }) => ({
  ...question,
  options: options.map((text, place) => ({ text, place })),
});

// Runs one round from the first question to the results. round comes from useQuizRound.
export function useQuiz(round, { hasIntro = false } = {}) {
  const { streak } = usePlayedDays();

  const [hasStarted, setHasStarted] = useState(!hasIntro);
  const [quiz, setQuiz] = useState(null); // { questions, save, rank, addExtra }
  const [loadFailed, setLoadFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [answers, setAnswers] = useState([]); // one for each answered question
  const [reached, setReached] = useState(0); // the furthest question opened
  const [viewed, setViewed] = useState(0); // the question on screen
  const [choice, setChoice] = useState(null);
  const [isChecking, setIsChecking] = useState(false);
  const [checkFailed, setCheckFailed] = useState(false);
  const [finished, setFinished] = useState(null); // { isPractice, isExtra, correct, isUnsaved, note }
  const [saveError, setSaveError] = useState(null);
  const ranking = useRef(null); // the latest answers on their way to the leaderboard

  const hasQuiz = quiz !== null;
  const load = useEffectEvent((signal) =>
    round
      .load({ signal })
      .then(({ questions }) =>
        setQuiz({
          questions: mixOptions(questions.map(addPlaces)),
          save: round.save,
          rank: round.rank,
          addExtra: round.addExtra,
        }),
      )
      .catch(() => {
        if (!signal.aborted) setLoadFailed(true);
      }),
  );
  useEffect(() => {
    if (!round.id || hasQuiz) return; // keep the same quiz if midnight passes
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [round.id, hasQuiz, attempt]);

  const total = quiz?.questions.length ?? 0;
  const isWaitingForAnswer = hasQuiz && answers.length === reached;
  // On the last question the time keeps going after the answer, and then the results open.
  const last = answers[total - 1];
  const isOnLastAnswer = Boolean(last) && !last.pauses && viewed === reached;
  const { secondsLeft, restart } = useCountdown(SECONDS_PER_QUESTION, {
    running: hasStarted && (isWaitingForAnswer || isOnLastAnswer) && !isChecking && !finished,
    onFinish: () => (isWaitingForAnswer ? submit(true) : finish()),
  });

  const question = quiz?.questions[viewed];
  const answer = answers[viewed];

  // When the time ran out, the quiz shows the answer for a moment and moves on by itself.
  const isPausing = Boolean(answer?.pauses) && viewed === reached && !finished;
  const pause = useCountdown(SECONDS_BEFORE_NEXT, {
    running: isPausing && !isChecking,
    onFinish: next,
  });
  let nextIn = null;
  if (isPausing) nextIn = pause.secondsLeft;
  else if (isOnLastAnswer) nextIn = secondsLeft;

  const correct = answers.filter((item) => item.isCorrect).length;

  const getSent = (list) =>
    list.map(({ choice: chosen }, index) => ({
      questionId: quiz.questions[index].id,
      choice: chosen,
    }));

  // Sends every answer so far, as soon as each one is given, so leaving the quiz keeps them.
  // Gives { answered, correct }, or null when it didn't work.
  function sendAnswers(list) {
    return quiz.rank(getSent(list)).catch((error) => {
      setSaveError(error.message);
      return null;
    });
  }

  // Also runs when the time is up, with whatever was chosen, or nothing.
  async function submit(isTimeUp) {
    // An answer given in the final seconds of the last question also gets a moment on screen.
    const isLastSecond = reached + 1 === total && secondsLeft < SECONDS_BEFORE_NEXT;
    const pauses = isTimeUp || isLastSecond;
    setViewed(reached);
    setIsChecking(true);
    setCheckFailed(false);
    try {
      const result = await checkAnswer(quiz.questions[reached].id, choice);
      const list = [...answers, { ...result, choice, pauses }];
      setAnswers(list);
      if (list.length === 1) recordActivity(`${round.kind}_start`); // the first answer
      if (quiz.rank && !round.isDone) ranking.current = sendAnswers(list);
      setChoice(null);
    } catch {
      setCheckFailed(true);
    } finally {
      setIsChecking(false);
    }
  }

  // The leaderboard's score is the one that counts, for example after leaving and starting again.
  async function finish() {
    const { isDone, note } = round;
    const isRanked = Boolean(quiz.rank) && !isDone;
    recordActivity(`${round.kind}_finish`);
    if (isDone && quiz.addExtra) {
      quiz.addExtra(getSent(answers), correct);
      setFinished({ isPractice: false, isExtra: true, correct, isUnsaved: false, note });
      return;
    }
    setIsChecking(true);
    const ranked = isRanked ? ((await ranking.current) ?? (await sendAnswers(answers))) : null;
    setIsChecking(false);

    const right = ranked?.correct ?? correct;
    setFinished({ isPractice: isDone, correct: right, isUnsaved: isRanked && !ranked, note });
    saveResult(right, Boolean(ranked));
  }

  function saveResult(right, isSaved) {
    quiz.save({ correct: right, total, points: right * POINTS_PER_ANSWER, isSaved });
  }

  async function saveAgain() {
    setIsChecking(true);
    const ranked = await sendAnswers(answers);
    setIsChecking(false);
    if (!ranked) return;
    setFinished({ ...finished, correct: ranked.correct, isUnsaved: false });
    saveResult(ranked.correct, true);
  }

  function next() {
    if (viewed < reached) {
      setViewed(viewed + 1);
    } else if (viewed + 1 < total) {
      setReached(viewed + 1);
      setViewed(viewed + 1);
      restart();
      pause.restart();
    } else {
      finish();
    }
  }

  function previous() {
    setViewed(Math.max(0, viewed - 1));
  }

  function playAgain() {
    // Without a quiz, the effect above gets new questions.
    setQuiz(round.isShuffled ? null : { ...quiz, questions: mixOptions(quiz.questions) });
    setLoadFailed(false);
    setAnswers([]);
    setReached(0);
    setViewed(0);
    setChoice(null);
    setCheckFailed(false);
    setFinished(null);
    restart();
    pause.restart();
  }

  function retryLoading() {
    setLoadFailed(false);
    setAttempt(attempt + 1);
  }

  // What each question was about, for reading more afterwards.
  const lessons = answers.map(({ source, isCorrect }, index) => ({
    id: quiz.questions[index].id,
    question: quiz.questions[index].question,
    source,
    isCorrect,
  }));

  const finalCorrect = finished?.correct ?? correct;
  let status = "playing";
  if (!hasStarted) status = "intro";
  else if (finished) status = "finished";
  else if (loadFailed) status = "failed";
  else if (!hasQuiz) status = "loading";

  return {
    status,
    start: () => setHasStarted(true),
    answeredCount: answers.length,
    question,
    number: viewed + 1,
    total,
    answer,
    choice: answer ? answer.choice : choice,
    canChoose: !answer && !isChecking && secondsLeft > 0,
    canSubmit: !answer && !isChecking && (choice !== null || secondsLeft === 0),
    canGoBack: viewed > 0,
    isLast: viewed + 1 === total,
    isChecking,
    checkFailed,
    secondsLeft: viewed < reached ? 0 : secondsLeft,
    points: finalCorrect * POINTS_PER_ANSWER,
    correct: finalCorrect,
    streak,
    lessons,
    isPractice: finished?.isPractice ?? false, // it gave no points
    isExtra: finished?.isExtra ?? false, // played after the first one of the day, and it gave points
    note: finished?.note,
    isUnsaved: finished?.isUnsaved ?? false, // the leaderboard didn't get this score
    saveError, // why, in the words of the database
    saveAgain,
    choose: setChoice,
    submit: () => submit(secondsLeft === 0),
    nextIn, // seconds until it moves on by itself, or null
    next,
    previous,
    playAgain,
    retryLoading,
  };
}
