import { useEffect, useRef, useState } from "react";
import { NightScreen } from "@/components/layout/NightScreen";
import { Button } from "@/components/ui/Button";
import { CloseButton } from "@/components/ui/CloseButton";
import { POINTS_PER_ANSWER, SECONDS_PER_QUESTION } from "@/lib/quizRules";
import { AnswerFeedback } from "./AnswerFeedback";
import { LeaveQuizDialog } from "./LeaveQuizDialog";
import { PointsBadge } from "./PointsBadge";
import { QuizOption } from "./QuizOption";
import { RoundTitle } from "./RoundTitle";
import { TimerRing } from "./TimerRing";

function getOptionStatus(place, { answer, choice }) {
  if (!answer) return place === choice ? "selected" : "idle";
  if (place === answer.correctChoice) return "correct";
  return place === choice ? "wrong" : "dimmed";
}

// quiz comes from useQuiz, and round from useQuizRound.
export function QuestionScreen({ quiz, round }) {
  const { question, answer } = quiz;
  const [isLeaving, setIsLeaving] = useState(false);
  const feedback = useRef(null);
  const hasAnswer = Boolean(answer);

  // On short phones the explanation opens below the screen, so this brings it into view.
  // Each new question starts at the top again.
  useEffect(() => {
    if (hasAnswer) feedback.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    else window.scrollTo({ top: 0 });
  }, [hasAnswer, question]);

  return (
    <NightScreen className="gap-4 pt-4 pb-0 short:gap-3">
      <header className="grid grid-cols-3 items-center">
        <CloseButton label="Leave the quiz" onClick={() => setIsLeaving(true)} />
        <div className="justify-self-center">
          <TimerRing secondsLeft={quiz.secondsLeft} totalSeconds={SECONDS_PER_QUESTION} />
        </div>
        <div className="justify-self-end">
          <PointsBadge points={quiz.points} />
        </div>
      </header>

      {round.heading ? (
        <RoundTitle heading={round.heading}>
          <p className="shrink-0 text-right text-xs leading-5 text-mint">
            Question
            <strong className="block text-sm text-white">
              {quiz.number} of {quiz.total}
            </strong>
          </p>
        </RoundTitle>
      ) : (
        <p className="-mb-2 text-sm">
          Question {quiz.number} of {quiz.total}
        </p>
      )}

      <div className="min-h-13">
        <h1 className="text-[clamp(1.35rem,6.6vw,1.8rem)] leading-snug">{question.question}</h1>
      </div>

      <div className="space-y-3.5 short:space-y-3">
        {question.options.map(({ text, place }) => (
          <QuizOption
            key={place}
            status={getOptionStatus(place, quiz)}
            disabled={!quiz.canChoose}
            onClick={() => quiz.choose(place)}
          >
            {text}
          </QuizOption>
        ))}
      </div>

      {answer && (
        <div ref={feedback} className="scroll-mb-32">
          <AnswerFeedback
            isCorrect={answer.isCorrect}
            isTimeUp={answer.choice === null}
            points={POINTS_PER_ANSWER}
            correctAnswer={question.options.find(({ place }) => place === answer.correctChoice).text}
            explanation={answer.explanation}
            source={answer.source}
          />
        </div>
      )}
      {quiz.checkFailed && !answer && (
        <p role="alert" className="text-center text-sm">
          We couldn&apos;t check your answer. Look at your connection, then press Submit again.
        </p>
      )}

      {/* Always on screen, so nobody has to scroll to find the button. */}
      <footer className="sticky bottom-0 z-10 -mx-4 mt-auto bg-linear-to-t from-night from-75% to-transparent px-4 pt-7 pb-5">
        {answer && quiz.nextIn !== null && (
          <p className="mb-2 text-center text-sm text-mint">
            {quiz.isLast ? "Your results" : "Next question"} in {quiz.nextIn}...
          </p>
        )}
        <div className="flex gap-3">
          {quiz.canGoBack && (
            <Button variant="outline" className="min-h-15 rounded-2xl" onClick={quiz.previous}>
              Previous
            </Button>
          )}
          <Button
            variant={answer ? "gold" : "leaf"}
            className="min-h-15 flex-1 rounded-2xl"
            disabled={!answer && !quiz.canSubmit}
            isLoading={quiz.isChecking}
            onClick={answer ? quiz.next : quiz.submit}
          >
            {answer ? (quiz.isLast ? "See results" : "Next question") : "Submit"}
          </Button>
        </div>
      </footer>

      <LeaveQuizDialog
        home={round.home}
        isOpen={isLeaving}
        onClose={() => setIsLeaving(false)}
        answered={quiz.answeredCount}
        total={quiz.total}
        points={quiz.points}
      />
    </NightScreen>
  );
}
