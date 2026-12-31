"use client";

import { useState } from "react";
import { NightScreen } from "@/components/layout/NightScreen";
import { PointsBadge } from "@/components/quiz/PointsBadge";
import { QuizOption } from "@/components/quiz/QuizOption";
import { TimerRing } from "@/components/quiz/TimerRing";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CloseButton } from "@/components/ui/CloseButton";
import { Dialog } from "@/components/ui/Dialog";
import { useRoomQuestion } from "@/hooks/useRoomQuestion";
import { getRoomMessage } from "@/lib/rooms";
import { RoomPlayers } from "./RoomPlayers";

function getOptionStatus(place, { is_over, correct_choice }, choice) {
  if (!is_over) return place === choice ? "selected" : "idle";
  if (place === correct_choice) return "correct";
  return place === choice ? "wrong" : "dimmed";
}

function getResult({ is_my_win, winner }) {
  if (is_my_win) return "You were first! +10 points";
  return winner ? `${winner} was first. +10 points` : "Nobody got this one.";
}

function LeaveDialog({ isOpen, onClose, onLeave }) {
  return (
    <Dialog isOpen={isOpen} onClose={onClose} label="Leave the game?">
      <div className="px-5 pt-7 pb-4 text-center">
        <h2 className="font-heading text-[1.6rem] font-medium">Leave the game?</h2>
        <p className="mt-2.5 mb-6 text-[0.95rem] leading-6 text-ink/75">
          You can&apos;t come back to this game, and your points here will be gone.
        </p>
        <Button variant="dark" fullWidth onClick={onClose}>
          Keep playing
        </Button>
        <Button variant="link" className="mt-4 text-error" onClick={onLeave}>
          Leave game
        </Button>
      </div>
    </Dialog>
  );
}

// One question for everyone. Tapping an option is the answer: there is no Submit button.
export function RoomQuestion({ game, onLeave }) {
  const { room, receivedAt, actionProblem, answer } = game;
  const { question, players } = room;
  const { text, lesson, opensIn, closesIn, nextIn } = useRoomQuestion({ question, receivedAt });
  const [tapped, setTapped] = useState(null); // shown at once, before the database answers
  const [isLeaving, setIsLeaving] = useState(false);

  const isOver = question.is_over;
  const isOpen = opensIn === 0 && text !== null;
  const choice = question.my_choice ?? (actionProblem ? null : tapped);
  const me = players.find(({ is_me }) => is_me);
  const answered = players.filter(({ has_answered }) => has_answered).length;

  function choose(place) {
    setTapped(place);
    answer(question.number, place);
  }

  return (
    <NightScreen className="gap-5 pb-6">
      <header className="grid grid-cols-3 items-center">
        <CloseButton label="Leave the game" onClick={() => setIsLeaving(true)} />
        <div className="justify-self-center">
          <TimerRing secondsLeft={isOver ? 0 : closesIn} totalSeconds={question.seconds} />
        </div>
        <div className="justify-self-end">
          <PointsBadge points={me?.points ?? 0} />
        </div>
      </header>
      <p className="text-sm">
        Question {question.number} of {question.total}
      </p>

      {!isOpen && !isOver && (
        <div role="status" className="my-auto text-center">
          <p className="font-heading text-xl">Get ready</p>
          <p className="font-heading text-8xl font-semibold text-star tabular-nums">
            {opensIn || "..."}
          </p>
        </div>
      )}

      {(isOpen || isOver) && text && (
        <>
          <h1 className="min-h-20 text-[clamp(1.25rem,6vw,1.65rem)] leading-snug">{text.question}</h1>
          <div className="space-y-4">
            {text.options.map((option) => (
              <QuizOption
                key={option.place}
                status={getOptionStatus(option.place, question, choice)}
                disabled={isOver || choice !== null || closesIn === 0}
                onClick={() => choose(option.place)}
              >
                {option.text}
              </QuizOption>
            ))}
          </div>
          <div role="status">
            {isOver ? (
              <Card tone="mist" className="motion-safe:animate-pop">
                <p className="font-bold text-night">{getResult(question)}</p>
                {lesson && <p className="mt-1 text-sm leading-5.5">{lesson.explanation}</p>}
                {lesson?.source && <p className="mt-2 text-xs">{lesson.source}</p>}
              </Card>
            ) : (
              <p className="min-h-10 text-center text-sm text-mint">
                {actionProblem && `${getRoomMessage(actionProblem)} `}
                {choice !== null && "Your answer is in. "}
                {answered > 0 && `${answered} of ${players.length} answered.`}
              </p>
            )}
          </div>
        </>
      )}

      {isOver && (
        <section aria-label="Points so far">
          <p className="mb-3 text-center text-sm text-mint">
            {question.number === question.total ? "Final results" : "Next question"} in {nextIn}...
          </p>
          <RoomPlayers players={players} showsPoints />
        </section>
      )}
      <LeaveDialog isOpen={isLeaving} onClose={() => setIsLeaving(false)} onLeave={onLeave} />
    </NightScreen>
  );
}
