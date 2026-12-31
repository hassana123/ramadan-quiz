import { createClient } from "@/lib/supabase/client";
import { cleanUsername, getUsernameError, USERNAME_MAX } from "@/lib/username";

const DUPLICATE = "23505"; // Postgres code for "this value is already used"
const NO_TABLE = "PGRST205"; // supabase/migrations hasn't been run in this project

export async function getProfile(userId) {
  const { data, error } = await createClient()
    .from("profiles")
    .select("username, country_code, time_zone, day_shift, on_leaderboard")
    .eq("user_id", userId)
    .maybeSingle();
  return { profile: data, error };
}

// Returns { error }: a message to show, or null when it saved.
export async function saveUsername(userId, value) {
  const invalid = getUsernameError(value);
  if (invalid) return { error: invalid };

  const { error } = await createClient()
    .from("profiles")
    .upsert({ user_id: userId, username: cleanUsername(value) });

  if (!error) return { error: null };
  if (error.code === DUPLICATE) {
    return { error: "Someone is already using this name.", isTaken: true };
  }
  if (error.code === NO_TABLE) {
    return { error: "You're signed in, but names can't be saved yet. Press Skip to continue." };
  }
  return { error: "We couldn't save your name. Please try again." };
}

// Up to three names like the taken one that nobody uses. [] when we can't tell.
export async function suggestUsernames(value) {
  const base = cleanUsername(value).slice(0, USERNAME_MAX - 5);
  const number = () => Math.floor(10 + Math.random() * 90);
  const { data } = await createClient().rpc("free_usernames", {
    candidates: [`${base}_${number()}`, `${base}Reads`, `${base}.${number()}`, `${base}${number()}`],
  });
  return (data ?? []).slice(0, 3);
}
