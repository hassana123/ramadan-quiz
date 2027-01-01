"use client";

import Image from "next/image";
import art from "@/assets/quiz-card-art.png";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useRamadanQuiz } from "@/hooks/useRamadanQuiz";
import { DAILY_QUESTIONS, getMinutes, RAMADAN_QUESTIONS } from "@/lib/quizRules";

function getText({ isOn, today, isDoneToday }) {
  if (isDoneToday) return today ? `Day ${today} is done.` : "Done for today. Play again for more points.";
  const questions = isOn ? RAMADAN_QUESTIONS : DAILY_QUESTIONS;
  return `${questions} questions · About ${getMinutes(questions)} minutes`;
}

// In Ramadan, and in test mode, it opens the Ramadan quiz. The rest of the year it opens the
// everyday quiz.
export function QuizCard() {
  const quiz = useRamadanQuiz();
  const doneLabel = quiz.today ? "See your days" : "Play again";

  return (
    <Card tone="coffee" className="relative isolate overflow-hidden">
      <Image src={art} alt="" loading="eager" className="absolute right-0 bottom-0 -z-10 max-[374px]:opacity-40" />
      <p className="text-xs font-semibold tracking-wide text-gold uppercase">Today&apos;s quiz</p>
      <h2 className="mt-1 max-w-60 text-[1.4rem] leading-snug font-semibold">
        {quiz.isOn ? "The month of mercy" : "Test your knowledge"}
      </h2>
      <p className="mt-1 text-sm opacity-85">{getText(quiz)}</p>
      <Button variant="gold" href={quiz.isOn ? "/quiz/ramadan" : "/quiz"} className="mt-3">
        {quiz.isDoneToday ? doneLabel : "Start quiz"} <span aria-hidden="true">→</span>
      </Button>
    </Card>
  );
}
