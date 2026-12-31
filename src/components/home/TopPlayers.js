"use client";

import { LeaderboardEmpty } from "@/components/leaderboard/LeaderboardEmpty";
import { LeaderboardRow } from "@/components/leaderboard/LeaderboardRow";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useLeaderboard } from "@/hooks/useLeaderboard";
import { useLeaderboardPeriods } from "@/hooks/useLeaderboardPeriods";

export function TopPlayers() {
  const [first] = useLeaderboardPeriods();
  const { status, players } = useLeaderboard(first?.value ?? null);

  return (
    <section className="min-h-70 space-y-3">
      <SectionHeader title="Leaderboard" href="/leaderboard" />
      {players.length > 0 && (
        <ol className="space-y-3">
          {players.slice(0, 3).map(({ id, place, username, points, isMe }) => (
            <LeaderboardRow key={id} rank={place} name={username} points={points} isMe={isMe} />
          ))}
        </ol>
      )}
      {status !== "loading" && players.length === 0 && (
        <LeaderboardEmpty hasFailed={status === "failed"} />
      )}
    </section>
  );
}
