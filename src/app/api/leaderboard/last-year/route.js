import { getLastYearPlayers } from "@/lib/lastYear";

// GET /api/leaderboard/last-year
export async function GET() {
  return Response.json({ players: await getLastYearPlayers() });
}
