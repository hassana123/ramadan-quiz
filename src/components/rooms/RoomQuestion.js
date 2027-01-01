"use client";

import { useState } from "react";
import { PointsBadge } from "@/components/quiz/PointsBadge";
import { QuizOption } from "@/components/quiz/QuizOption";
import { TimerRing } from "@/components/quiz/TimerRing";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { CloseButton } from "@/components/ui/CloseButton";
import { CoinIcon } from "@/components/ui/CoinIcon";
import { Dialog } from "@/components/ui/Dialog";
import { useRoomQuestion } from "@/hooks/useRoomQuestion";
import { cn } from "@/lib/cn";
import { getRoomMessage } from "@/lib/rooms";
import { RoomRivals } from "./RoomRivals";
import { RoomScores } from "./RoomScores";
import { RoomScreen } from "./RoomScreen";

const LETTERS = ["A", "B", "C", "D"];

function getOptionStatus(place, { is_over, correct_choice }, choice) {
  if (!is_over) return place === choice ? "selected" : "idle";
  if (place === correct_choice) return "correct";
  return place === choice ? "wrong" : "dimmed";
}

function getResult({ is_my_win, winner }) {
  if (is_my_win) return "You were first! +10 points";
  return winner ? `${winner} was first. +10 points` : "Nobody got this one.";
}

// Who was first, and what there is to learn from the question.
function RoundResult({ question, lesson }) {
  const { is_my_win: isMyWin, winner } = question;
  return (
    <div className="rounded-3xl bg-page p-4 text-ink motion-safe:animate-pop">
      <div className="flex items-center gap-3">
        {isMyWin && <CoinIcon className="size-11 shrink-0" />}
        {!isMyWin && winner && <Avatar name={winner} className="size-11 shrink-0" />}
        <p className="min-w-0 font-heading text-lg leading-6 font-semibold wrap-anywhere text-night">
          {getResult(question)}
        </p>
      </div>
      {lesson && <p className="mt-2.5 text-sm leading-5.5">{lesson.explanation}</p>}
      {lesson?.source && <p className="mt-2 text-xs text-muted">{lesson.source}</p>}
    </div>
  );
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

  function choose(place) {
    setTapped(place);
    answer(question.number, place);
  }

  return (
    <RoomScreen className="gap-4 pt-5 pb-6">
      <header className="grid grid-cols-3 items-center">
        <CloseButton label="Leave the game" onClick={() => setIsLeaving(true)} />
        <div className="justify-self-center">
          <TimerRing secondsLeft={isOver ? 0 : closesIn} totalSeconds={question.seconds} />
        </div>
        <div className="justify-self-end">
          <PointsBadge points={me?.points ?? 0} />
        </div>
      </header>
      <div
        role="progressbar"
        aria-label={`Question ${question.number} of ${question.total}`}
        aria-valuemin={0}
        aria-valuemax={question.total}
        aria-valuenow={question.number}
        className="flex gap-1"
      >
        {Array.from({ length: question.total }, (_, index) => (
          <span
            key={index}
            className={cn("h-1.5 flex-1 rounded-full", index < question.number ? "bg-star" : "bg-white/20")}
          />
        ))}
      </div>
      {!isOver && <RoomRivals players={players} />}

      {!isOpen && !isOver && (
        <div role="status" className="my-auto text-center">
          <p className="font-heading text-xl">
            Question {question.number} of {question.total}
          </p>
          <p
            key={opensIn}
            className="mx-auto mt-6 grid size-44 place-items-center rounded-full border-4 border-star bg-night/60 font-heading text-8xl font-semibold text-star tabular-nums shadow-[0_0_60px_rgb(255_200_0/0.25)] motion-safe:animate-pop"
          >
            {opensIn || "..."}
          </p>
          <p className="mt-6 font-heading text-lg text-mint">Get ready</p>
        </div>
      )}

      {(isOpen || isOver) && text && (
        <>
          <h1 className="grid min-h-24 place-items-center rounded-3xl bg-hill-dark/70 px-4 py-4 text-center text-[clamp(1.15rem,5.4vw,1.5rem)] leading-snug">{text.question}</h1>
          <div className="space-y-4">
            {text.options.map((option, index) => (
              <QuizOption
                key={option.place}
                letter={LETTERS[index]}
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
              <RoundResult question={question} lesson={lesson} />
            ) : (
              <p className="min-h-10 text-center text-sm text-mint">
                {actionProblem && `${getRoomMessage(actionProblem)} `}
                {choice !== null && "Your answer is in. Waiting for the others..."}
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
          <RoomScores players={players} />
        </section>
      )}
      <LeaveDialog isOpen={isLeaving} onClose={() => setIsLeaving(false)} onLeave={onLeave} />
    </RoomScreen>
  );
}
