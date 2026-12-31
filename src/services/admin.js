import { createClient } from "@/lib/supabase/client";

let bank = null; // the questions are big, so they are fetched once per visit

export async function fetchIsAdmin() {
  const { data } = await createClient().rpc("is_admin");
  return data === true;
}

async function loadBank() {
  const response = await fetch("/api/admin/questions");
  if (!response.ok) throw new Error(`Questions didn't load: ${response.status}`);
  return response.json();
}

// { questions, defaultDays }
export function fetchQuestionBank() {
  if (!bank) {
    bank = loadBank();
    bank.catch(() => {
      bank = null; // so it can be tried again
    });
  }
  return bank;
}

// The days saved for a Hijri year: [{ day, title, questionIds }]
export async function fetchSavedDays(year) {
  const { data, error } = await createClient()
    .from("ramadan_quiz_days")
    .select("day, title, question_ids")
    .eq("year", year);
  if (error) throw error;
  return data.map(({ question_ids, ...day }) => ({ ...day, questionIds: question_ids }));
}

export async function saveDay(year, { day, title, questionIds }) {
  const { error } = await createClient()
    .from("ramadan_quiz_days")
    .upsert({ year, day, title, question_ids: questionIds });
  if (error) throw error;
}

// Goes back to the app's own choice for a day.
export async function removeDay(year, day) {
  const { error } = await createClient()
    .from("ramadan_quiz_days")
    .delete()
    .eq("year", year)
    .eq("day", day);
  if (error) throw error;
}

async function call(name, values) {
  const { data, error } = await createClient().rpc(name, values);
  if (error) throw error;
  return data;
}

// The numbers on the overview page, with "days" for the last 14 days.
export async function fetchOverview(today) {
  const { new_accounts, ...overview } = await call("admin_overview", { today });
  return { ...overview, newAccounts: new_accounts };
}

// What everyone did, guests too: { days, week, guestPlayers, actions: { quiz_start: { ... } } }
export async function fetchActivity(today) {
  const { guest_players, actions, ...activity } = await call("admin_activity", { today });
  return {
    ...activity,
    guestPlayers: guest_players,
    actions: Object.fromEntries(actions.map(({ action, ...totals }) => [action, totals])),
  };
}

// How each Ramadan day went: { 12: { players, average } }
export async function fetchDayResults(year) {
  const rows = await call("admin_day_results", { season: year });
  return Object.fromEntries(rows.map(({ day, ...result }) => [day, result]));
}

export const PLAYERS_PER_PAGE = 25;

// sortBy: "newest", "points" or "recent". page starts at 0. Returns { total, players }.
export async function fetchPlayers({ search, sortBy, page }) {
  const rows = await call("admin_players", { search, sort_by: sortBy, page });
  return {
    total: rows[0]?.total ?? 0,
    players: rows.map((row) => ({
      id: row.user_id,
      username: row.username,
      joinedAt: row.joined_at,
      quizzes: row.quizzes,
      points: row.points,
      lastPlayed: row.last_played,
      isHidden: row.is_hidden,
      isGuest: row.is_guest,
    })),
  };
}

// Takes someone off the leaderboard, or puts them back.
export async function setPlayerHidden(player, hidden) {
  await call("admin_set_hidden", { player, hidden });
}
