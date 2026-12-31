import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";

// Both return [{ id, place, username, points, isMe }], highest points first.

// period: "week" or "ramadan". today: the date where this person is.
export async function fetchLeaderboard(period, today) {
  if (!isSupabaseConfigured) throw new Error("Supabase isn't set up");
  const { data, error } = await createClient().rpc("get_leaderboard", { period, today });
  if (error) throw error;
  return data.map(({ is_me, ...player }) => ({ ...player, id: player.username, isMe: is_me }));
}

export async function fetchLastYearLeaderboard() {
  const response = await fetch("/api/leaderboard/last-year");
  const { players } = await response.json();
  if (!players) throw new Error("Last year's scores didn't load");
  return players;
}
