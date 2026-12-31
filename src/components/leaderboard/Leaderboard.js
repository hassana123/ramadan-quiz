"use client";

import { useState } from "react";
import { SheetScreen } from "@/components/layout/SheetScreen";
import { TopBar } from "@/components/layout/TopBar";
import { Button } from "@/components/ui/Button";
import { Switch } from "@/components/ui/Switch";
import { useAuth } from "@/hooks/useAuth";
import { useDisplayName } from "@/hooks/useDisplayName";
import { useLeaderboard } from "@/hooks/useLeaderboard";
import { useLeaderboardPeriods } from "@/hooks/useLeaderboardPeriods";
import { usePoints } from "@/hooks/usePoints";
import { useUsername } from "@/hooks/useUsername";
import { LeaderboardEmpty } from "./LeaderboardEmpty";
import { LeaderboardRow } from "./LeaderboardRow";
import { MyPlace } from "./MyPlace";
import { Podium } from "./Podium";

// What someone without a place can do to get one.
function getStep({ isGuest, username, points }) {
  if (isGuest) return { hint: "Sign in to join", link: "Sign in", href: "/?signin=1" };
  if (username === "") {
    return { hint: "Choose a name to join", link: "Choose a name", href: "/username" };
  }
  // Points from before they signed in, or that never got through, aren't on the leaderboard.
  return {
    hint: points > 0 ? `${points} points are only on this device. Play to join` : "Play to join",
  };
}

export function Leaderboard() {
  const periods = useLeaderboardPeriods();
  const [picked, setPicked] = useState(null);
  const period = picked ?? periods[0]?.value ?? null;
  const isLastYear = period === "last-year";
  const { status, players, me } = useLeaderboard(period);
  const { isGuest } = useAuth();
  const username = useUsername();
  const name = useDisplayName();
  const { quiz } = usePoints();
  const hasPlayers = players.length > 0;
  const points = quiz[period] ?? quiz.total;
  const step = getStep({ isGuest, username, points });

  return (
    <SheetScreen
      hasNav
      className="gap-3 pt-8 pb-6"
      header={
        <div className="w-full pt-6">
          <TopBar title="Leaderboard" />
          {periods.length > 1 && (
            <Switch
              label="Show points for"
              options={periods}
              value={period}
              onChange={setPicked}
              className="mx-auto mt-4 max-w-80 [&>button]:px-2"
            />
          )}
          {isLastYear && (
            <p className="mt-4 text-center text-sm text-mint">Last year&apos;s scores, Ramadan 2026</p>
          )}
          {/* The sheet covers the foot of the podium. */}
          <div className="mt-5 -mb-6 min-h-24">
            {hasPlayers && <Podium players={players} />}
            {status === "loading" && (
              <p role="status" className="pt-6 text-center text-sm">
                Getting the leaderboard...
              </p>
            )}
          </div>
        </div>
      }
    >
      {hasPlayers && (
        <>
          <ol className="space-y-3">
            {players.slice(3).map((player) => (
              <LeaderboardRow
                key={player.id}
                rank={player.place}
                name={player.username}
                points={player.points}
                isMe={player.isMe}
              />
            ))}
          </ol>
        </>
      )}
      {status !== "loading" && !hasPlayers && <LeaderboardEmpty hasFailed={status === "failed"} />}

      <div className="sticky bottom-(--nav-height) -mx-4 mt-auto bg-linear-to-t from-page from-75% to-transparent px-4 pt-6 pb-5 text-center">
        <MyPlace
          name={name}
          me={me}
          players={players}
          points={isGuest ? points : 0}
          hint={step.hint}
        />
        {step.href && (
          <Button variant="link" href={step.href} className="mt-3 text-sm text-night">
            {step.link}
          </Button>
        )}
      </div>
    </SheetScreen>
  );
}
