"use client";

import { newNumber } from "@/lib/deviceNumber";
import { POINTS_PER_ANSWER } from "@/lib/quizRules";
import { STORAGE_KEYS } from "@/lib/storageKeys";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { fetchExtraGames, saveExtraGame } from "@/services/extraGames";
import { useAuth } from "./useAuth";
import { useLocalStorage } from "./useLocalStorage";

// saved: right answers the account has, by day. waiting: games it doesn't have yet.
const NONE = { saved: {}, waiting: {} };

const without = (items, id) =>
  Object.fromEntries(Object.entries(items).filter(([key]) => key !== id));

// Everyday quizzes after the first one each day. They add to someone's points and badges.
// An account's games count on the leaderboard too.
// A guest's games wait on the device, and move to their account when they sign in.
export function useExtraGames() {
  const { user } = useAuth();
  const [guest, setGuest] = useLocalStorage(STORAGE_KEYS.extraGames, NONE);
  const [own, setOwn] = useLocalStorage(STORAGE_KEYS.extraGames + (user ? `:${user.id}` : ""), NONE);

  const waiting = user ? { ...guest.waiting, ...own.waiting } : own.waiting;
  const scores = [
    ...Object.entries(own.saved).map(([day, correct]) => ({ day, correct })),
    ...Object.values(waiting),
  ].map(({ day, correct }) => ({ day, points: correct * POINTS_PER_ANSWER }));

  async function send(id, game) {
    const correct = await saveExtraGame(id, game);
    setGuest((old) => ({ ...old, waiting: without(old.waiting, id) }));
    setOwn((old) => ({
      saved: { ...old.saved, [game.day]: correct },
      waiting: without(old.waiting, id),
    }));
  }

  // It counts straight away. If the account can't be reached, sync sends it later.
  function add(game) {
    const id = newNumber();
    setOwn((old) => ({ ...old, waiting: { ...old.waiting, [id]: game } }));
    if (user && isSupabaseConfigured) send(id, game).catch(() => {});
  }

  // Sends what is waiting, then takes the account's own count.
  async function sync(isCurrent) {
    for (const [id, game] of Object.entries(waiting)) await send(id, game).catch(() => {});
    const saved = await fetchExtraGames().catch(() => null); // offline: keep what's here
    if (saved && isCurrent()) setOwn((old) => ({ ...old, saved }));
  }

  return { scores, add, sync };
}
