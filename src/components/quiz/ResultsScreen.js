"use client";

import { NightScreen } from "@/components/layout/NightScreen";
import { Button } from "@/components/ui/Button";
import { CloseButton } from "@/components/ui/CloseButton";
import { CoinIcon } from "@/components/ui/CoinIcon";
import { Icon } from "@/components/ui/Icon";
import { ShareSheet } from "@/components/ui/ShareSheet";
import { useAuth } from "@/hooks/useAuth";
import { useDisplayName } from "@/hooks/useDisplayName";
import { useShare } from "@/hooks/useShare";
import { getAppUrl } from "@/lib/share";
import { BadgeNews } from "./BadgeNews";
import { LearnMore } from "./LearnMore";
import { RoundTitle } from "./RoundTitle";
import { StatTile } from "./StatTile";

// The two faint green shapes at the edges.
function ResultsArt() {
  return (
    <>
      <div className="absolute top-80 -right-20 h-44 w-32 -rotate-20 bg-leaf/10" />
      <div className="absolute bottom-0 left-0 h-45 w-42 bg-leaf/10" />
    </>
  );
}

function getNote({ note, isPractice, isExtra, isUnsaved, isGuest, doneNote }) {
  if (note) return note;
  if (isPractice || isExtra) return doneNote;
  return isGuest && !isUnsaved
    ? "You're on the leaderboard as a guest. Sign in to keep your points."
    : "Invite friends to play too.";
}

export function ResultsScreen({
  round,
  points,
  correct,
  total,
  streak,
  lessons,
  isPractice,
  isExtra,
  note,
  isUnsaved,
  saveError,
  isSaving,
  onSaveAgain,
  onPlayAgain,
  onChooseTopic,
}) {
  const name = useDisplayName();
  const { isGuest } = useAuth();
  const share = useShare();

  function handleShare() {
    share.open({
      heading: "Share with friends",
      title: "Hallaly",
      text: `I got ${correct} out of ${total} in ${round.name}. Can you beat me?`,
      url: getAppUrl(),
    });
  }

  const stats = [
    { icon: "question", value: total, label: "Questions" },
    { icon: "check", value: correct, label: "Correct" },
    { icon: "cross", value: total - correct, label: "Incorrect" },
    { icon: "flame", value: streak, label: "Streak" },
  ];

  return (
    <NightScreen className="text-center" art={<ResultsArt />}>
      <div className="text-left">
        <CloseButton href={round.home} label="Close" />
      </div>

      {round.heading && (
        <div className="mt-5">
          <RoundTitle heading={round.heading} />
        </div>
      )}

      <div className="mt-6 bg-[radial-gradient(closest-side,var(--color-glow),transparent)] py-10">
        <CoinIcon className="mx-auto size-34" />
      </div>
      <h1 className="font-heading text-[1.75rem] font-medium wrap-anywhere">
        Masha Allah{name && `, ${name}`}!
      </h1>
      <p className="mt-3 text-sm leading-6">
        {isPractice ? "You would have gained" : "You gained"}{" "}
        <strong className="text-lg text-points">{points} points</strong> from this quiz.
        <br />
        {getNote({ note, isPractice, isExtra, isUnsaved, isGuest, doneNote: round.doneNote })}
      </p>
      {isUnsaved && (
        <div role="alert" className="mt-4 rounded-2xl border border-star/70 px-4 py-3 text-sm">
          <p>We couldn&apos;t add this score to the leaderboard yet. We&apos;ll try again by itself when you open the app today.</p>
          {saveError && <p className="mt-1 text-xs text-mint">Reason: {saveError}</p>}
          <Button variant="link" className="text-star" isLoading={isSaving} onClick={onSaveAgain}>
            Try again
          </Button>
        </div>
      )}

      <div className="mt-10 grid grid-cols-4 gap-2.5">
        {stats.map(({ icon, value, label }) => (
          <StatTile
            key={label}
            icon={<Icon name={icon} className="mb-1 size-8" />}
            value={value}
            label={label}
          />
        ))}
      </div>

      <LearnMore lessons={lessons} />
      {!isPractice && <BadgeNews gained={points} />}

      <div className="mt-auto flex flex-col items-center gap-5 pt-10">
        <Button fullWidth href="/leaderboard">
          Check leaderboard
        </Button>
        <Button
          variant="outline"
          fullWidth
          className="min-h-15"
          icon={<Icon name="restart" className="size-5" />}
          onClick={onPlayAgain}
        >
          Play again
        </Button>
        {onChooseTopic && (
          <Button variant="link" onClick={onChooseTopic}>
            Choose another topic
          </Button>
        )}
        <Button variant="link" onClick={handleShare}>
          Share with friends
        </Button>
      </div>
      <ShareSheet {...share.sheet} />
    </NightScreen>
  );
}
