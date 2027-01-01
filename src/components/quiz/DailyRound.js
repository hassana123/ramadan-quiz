"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { useDailyRound } from "@/hooks/useQuizRound";
import { useRamadanQuiz } from "@/hooks/useRamadanQuiz";
import { useVisit } from "@/hooks/useVisit";
import { Quiz } from "./Quiz";
import { QuizIntro } from "./QuizIntro";
import { TopicSheet } from "./TopicSheet";

function TopicButton({ children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-4 flex min-h-15 short:mt-2 short:min-h-13 short:py-1 w-full items-center gap-3 rounded-2xl border border-star/40 bg-star/12 px-4 py-2 text-left focus-visible:outline-3 focus-visible:outline-star"
    >
      <span className="min-w-0 flex-1 font-heading leading-5.5">
        <span className="block text-xs text-star">Topic</span>
        <span className="block truncate font-medium">{children}</span>
      </span>
      <span className="flex shrink-0 items-center gap-1 text-sm text-mint">
        Change <Icon name="down" className="size-4" />
      </span>
    </button>
  );
}

// The first quiz page. "Start quiz" plays a shuffled quiz on everything, or on a chosen topic.
// In Ramadan it opens the Ramadan quiz, unless a topic is chosen.
export function DailyRound() {
  const visit = useVisit();
  const [topic, setTopic] = useState(null); // { id, name }
  const [choices, setChoices] = useState(0); // goes up with every choice, so a new quiz starts
  const [isChoosing, setIsChoosing] = useState(false);
  const round = useDailyRound(topic);
  const { isOn: isRamadanOn } = useRamadanQuiz();
  const anyText = isRamadanOn ? "The Ramadan quiz" : "A mix of everything";
  const opensRamadan = isRamadanOn && !topic;

  function choose(next) {
    setTopic(next);
    setChoices(choices + 1);
    setIsChoosing(false);
  }

  return (
    <>
      <Quiz
        key={`${visit}-${choices}`}
        round={round}
        onChooseTopic={() => setIsChoosing(true)}
        renderIntro={(start) => (
          <QuizIntro
            round={round}
            picker={
              <TopicButton onClick={() => setIsChoosing(true)}>{topic?.name ?? anyText}</TopicButton>
            }
          >
            <Button fullWidth {...(opensRamadan ? { href: "/quiz/ramadan" } : { onClick: start })}>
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
      <TopicSheet
        isOpen={isChoosing}
        onClose={() => setIsChoosing(false)}
        chosen={topic}
        anyText={anyText}
        onChoose={choose}
      />
    </>
  );
}
