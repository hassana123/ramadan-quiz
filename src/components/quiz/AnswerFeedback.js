import { Card } from "@/components/ui/Card";
import { CoinIcon } from "@/components/ui/CoinIcon";
import { Icon } from "@/components/ui/Icon";

function getTitle({ isCorrect, isTimeUp, points }) {
  if (isCorrect) return `That's the right answer. +${points} points`;
  return isTimeUp ? "Time's up. No points this time." : "That's the wrong answer";
}

// Shown after someone answers, or runs out of time.
export function AnswerFeedback({
  isCorrect,
  isTimeUp = false,
  points,
  correctAnswer,
  explanation,
  source,
}) {
  return (
    <Card tone="mist" role="status" className="flex gap-3.5">
      {isCorrect ? (
        <CoinIcon className="size-7 shrink-0" />
      ) : (
        <Icon name={isTimeUp ? "clock" : "cross"} className="size-6 shrink-0 text-night" />
      )}
      <div className="min-w-0">
        <p className="font-bold text-night">{getTitle({ isCorrect, isTimeUp, points })}</p>
        {!isCorrect && (
          <p className="mt-1 text-sm">
            The correct answer is <strong>{correctAnswer}</strong>.
          </p>
        )}
        <p className="mt-1 text-sm leading-5.5">{explanation}</p>
        {source && <p className="mt-2 text-xs">{source}</p>}
      </div>
    </Card>
  );
}
