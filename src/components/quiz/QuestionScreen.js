import { useState } from "react";
import { NightScreen } from "@/components/layout/NightScreen";
import { Button } from "@/components/ui/Button";
import { CloseButton } from "@/components/ui/CloseButton";
import { POINTS_PER_ANSWER, SECONDS_PER_QUESTION } from "@/lib/quizRules";
import { AnswerFeedback } from "./AnswerFeedback";
import { LeaveQuizDialog } from "./LeaveQuizDialog";
import { PointsBadge } from "./PointsBadge";
import { QuizOption } from "./QuizOption";
import { TimerRing } from "./TimerRing";

function getOptionStatus(place, { answer, choice }) {
  if (!answer) return place === choice ? "selected" : "idle";
  if (place === answer.correctChoice) return "correct";
  return place === choice ? "wrong" : "dimmed";
}

// quiz comes from useQuiz.
export function QuestionScreen({ quiz, home }) {
  const { question, answer } = quiz;
  const [isLeaving, setIsLeaving] = useState(false);

  return (
    <NightScreen className="gap-6">
      <header className="grid grid-cols-3 items-center">
        <CloseButton label="Leave the quiz" onClick={() => setIsLeaving(true)} />
        <div className="justify-self-center">
          <TimerRing secondsLeft={quiz.secondsLeft} totalSeconds={SECONDS_PER_QUESTION} />
        </div>
        <div className="justify-self-end">
          <PointsBadge points={quiz.points} />
        </div>
      </header>

      <div className="min-h-32">
        <p className="text-sm">
          Question {quiz.number} of {quiz.total}
        </p>
        <h1 className="mt-4 text-[clamp(1.35rem,6.6vw,1.8rem)] leading-snug">{question.question}</h1>
      </div>

      <div className="space-y-5">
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
        <AnswerFeedback
          isCorrect={answer.isCorrect}
          isTimeUp={answer.choice === null}
          points={POINTS_PER_ANSWER}
          correctAnswer={question.options.find(({ place }) => place === answer.correctChoice).text}
          explanation={answer.explanation}
          source={answer.source}
        />
      )}
      {quiz.checkFailed && !answer && (
        <p role="alert" className="text-center text-sm">
          We couldn&apos;t check your answer. Look at your connection, then press Submit again.
        </p>
      )}

      {answer ? (
        <footer className="mt-auto flex flex-col items-center gap-3 pt-4">
          {quiz.nextIn !== null && (
            <p className="text-sm text-mint">
              {quiz.isLast ? "Your results" : "Next question"} in {quiz.nextIn}...
            </p>
          )}
          <Button fullWidth isLoading={quiz.isChecking} onClick={quiz.next}>
            {quiz.isLast ? "See results" : "Next question"}
          </Button>
          {quiz.canGoBack && (
            <Button variant="link" onClick={quiz.previous}>
              Previous
            </Button>
          )}
        </footer>
      ) : (
        <footer className="mt-auto flex items-center justify-between gap-4 pt-4">
          <Button
            variant="outline"
            className="min-h-15 min-w-35"
            disabled={!quiz.canGoBack}
            onClick={quiz.previous}
          >
            Previous
          </Button>
          <Button
            variant="leaf"
            className="min-h-15 min-w-35"
            disabled={!quiz.canSubmit}
            isLoading={quiz.isChecking}
            onClick={quiz.submit}
          >
            Submit
          </Button>
        </footer>
      )}

      <LeaveQuizDialog
        home={home}
        isOpen={isLeaving}
        onClose={() => setIsLeaving(false)}
        answered={quiz.answeredCount}
        total={quiz.total}
        points={quiz.points}
      />
    </NightScreen>
  );
}
