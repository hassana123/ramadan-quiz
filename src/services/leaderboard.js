import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { readGuest } from "./guest";

// Both return [{ id, place, username, points, isMe, isGuest }], highest points first.

// period: "all", "week" or "ramadan". today: the date where this person is.
export async function fetchLeaderboard(period, today) {
  if (!isSupabaseConfigured) throw new Error("Supabase isn't set up");
  const guest = readGuest();
  const { data, error } = await createClient().rpc("get_leaderboard", {
    period,
    today,
    ...(guest && { guest }),
  });
  if (error) throw error;
  return data.map(({ is_me, is_guest, ...player }, index) => ({
    ...player,
    id: `${index}-${player.username}`, // guests can share a name
    isMe: is_me,
    isGuest: is_guest,
  }));
}

export async function fetchLastYearLeaderboard() {
  const response = await fetch("/api/leaderboard/last-year");
  const { players } = await response.json();
  if (!players) throw new Error("Last year's scores didn't load");
  return players;
}
