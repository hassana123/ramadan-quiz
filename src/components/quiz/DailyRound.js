"use client";

import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { useDailyRound } from "@/hooks/useQuizRound";
import { useRamadanQuiz } from "@/hooks/useRamadanQuiz";
import { useVisit } from "@/hooks/useVisit";
import { Quiz } from "./Quiz";
import { QuizIntro } from "./QuizIntro";

// The first quiz page. "Start quiz" plays a shuffled quiz, or opens the Ramadan quiz in Ramadan.
export function DailyRound() {
  const visit = useVisit();
  const round = useDailyRound();
  const { isOn: isRamadanOn } = useRamadanQuiz();

  return (
    <Quiz
      key={visit}
      round={round}
      renderIntro={(start) => (
        <QuizIntro round={round}>
          <Button fullWidth {...(isRamadanOn ? { href: "/quiz/ramadan" } : { onClick: start })}>
            Start quiz
          </Button>
          <Button
            variant="outline"
            fullWidth
            className="min-h-16 rounded-3xl font-semibold uppercase"
            icon={<Icon name="people" className="size-5 text-star" />}
            href="/rooms"
          >
            Play with friends
          </Button>
        </QuizIntro>
      )}
    />
  );
}
