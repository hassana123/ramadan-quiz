"use client";

import { NightScreen } from "@/components/layout/NightScreen";
import { Button } from "@/components/ui/Button";
import { useQuiz } from "@/hooks/useQuiz";
import { QuestionScreen } from "./QuestionScreen";
import { ResultsScreen } from "./ResultsScreen";

// round comes from useDailyRound or useRamadanRound.
// renderIntro(start) draws a page to show first. Without it, the first question opens at once.
// onChooseTopic opens the topics from the results, for a quiz that has them.
export function Quiz({ round, renderIntro, onChooseTopic }) {
  const quiz = useQuiz(round, { hasIntro: Boolean(renderIntro) });

  if (quiz.status === "intro") return renderIntro(quiz.start);
  if (quiz.status === "playing") return <QuestionScreen quiz={quiz} round={round} />;
  if (quiz.status === "finished") {
    return (
      <ResultsScreen
        round={round}
        points={quiz.points}
        correct={quiz.correct}
        total={quiz.total}
        streak={quiz.streak}
        lessons={quiz.lessons}
        isPractice={quiz.isPractice}
        isExtra={quiz.isExtra}
        note={quiz.note}
        isUnsaved={quiz.isUnsaved}
        saveError={quiz.saveError}
        isSaving={quiz.isChecking}
        onSaveAgain={quiz.saveAgain}
        onPlayAgain={quiz.playAgain}
        onChooseTopic={onChooseTopic}
      />
    );
  }

  return (
    <NightScreen className="items-center justify-center gap-6 text-center">
      {quiz.status === "loading" ? (
        <p role="status">Getting the questions...</p>
      ) : (
        <>
          <p role="alert">We couldn&apos;t load this quiz. Check your connection.</p>
          <Button variant="leaf" onClick={quiz.retryLoading}>
            Try again
          </Button>
          <Button variant="link" href={round.home}>
            Go back
          </Button>
        </>
      )}
    </NightScreen>
  );
}
