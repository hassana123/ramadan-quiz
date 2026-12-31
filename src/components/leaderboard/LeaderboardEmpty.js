import { Card } from "@/components/ui/Card";

export function LeaderboardEmpty({ hasFailed = false }) {
  return (
    <Card className="py-8 text-center">
      <p className="font-medium">{hasFailed ? "We couldn't load the leaderboard" : "No scores yet"}</p>
      <p className="mt-1 text-sm text-muted">
        {hasFailed ? "Please try again in a moment." : "Play today's quiz to be the first."}
      </p>
    </Card>
  );
}
