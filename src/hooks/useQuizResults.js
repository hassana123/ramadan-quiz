"use client";

import { useCallback } from "react";
import { STORAGE_KEYS } from "@/lib/storageKeys";
import { getStreak } from "@/lib/streak";
import { useAuth } from "./useAuth";
import { useLocalStorage } from "./useLocalStorage";
import { useToday } from "./useToday";

const NONE = {};

function mergeSeasons(first, second) {
  const seasons = [...new Set([...Object.keys(first), ...Object.keys(second)])];
  return Object.fromEntries(
    seasons.map((season) => [season, { ...first[season], ...second[season] }]),
  );
}

// The first score is kept. One that reached the account replaces one that didn't.
function pickResult(saved, result) {
  return saved && (saved.isSaved || !result.isSaved) ? saved : result;
}

// Marks results as not in the account.
const unmark = (results) =>
  Object.fromEntries(
    Object.entries(results).map(([key, result]) => [key, { ...result, isSaved: false }]),
  );

const unmarkSeasons = (seasons) =>
  Object.fromEntries(Object.entries(seasons).map(([season, days]) => [season, unmark(days)]));

// The scores on this device. Only the first score of a quiz counts. Later tries are practice.
// isSaved: the database has it too, so it is on the leaderboard.
// daily:   { "2027-01-08": { correct, total, points, isSaved } }
// ramadan: { "1448": { 12: { correct, total, points, isSaved, playedOn: "2027-02-19" } } }
// isDaily: a test game that is in daily as well.
// Each account has its own copy. Days played as a guest are shown to whoever signs in.
export function useQuizResults() {
  const today = useToday();
  const { user } = useAuth();
  const ending = user ? `:${user.id}` : "";
  const [guestDaily] = useLocalStorage(STORAGE_KEYS.quizResults, NONE);
  const [guestRamadan] = useLocalStorage(STORAGE_KEYS.ramadanResults, NONE);
  const [ownDaily, setDaily] = useLocalStorage(STORAGE_KEYS.quizResults + ending, NONE);
  const [ownRamadan, setRamadan] = useLocalStorage(STORAGE_KEYS.ramadanResults + ending, NONE);

  // What a guest saved isn't in this account until it was moved there.
  const daily = { ...(user ? unmark(guestDaily) : guestDaily), ...ownDaily };
  const ramadan = mergeSeasons(user ? unmarkSeasons(guestRamadan) : guestRamadan, ownRamadan);

  const scores = [
    ...Object.entries(daily).map(([day, { points }]) => ({ day, points })),
    ...Object.entries(ramadan)
      .flatMap(([season, days]) =>
        // In test mode, the first game of a day is in daily too, so it isn't counted twice.
        Object.values(days).filter(({ isDaily }) => season !== "test" || !isDaily),
      )
      .map(({ playedOn, points }) => ({ day: playedOn, points })),
  ];
  const completedDays = [...new Set(scores.map(({ day }) => day))];

  function saveDaily(dateKey, result) {
    setDaily((saved) => ({ ...saved, [dateKey]: pickResult(saved[dateKey], result) }));
  }

  function saveRamadan(season, day, result) {
    setRamadan((saved) => {
      const kept = pickResult(saved[season]?.[day], { ...result, playedOn: today });
      return { ...saved, [season]: { ...saved[season], [day]: kept } };
    });
  }

  // The account decides which scores are saved. Its results replace the ones on this device.
  const matchAccount = useCallback(
    (account) => {
      setDaily((saved) => ({ ...unmark(saved), ...account.daily }));
      setRamadan((saved) => mergeSeasons(unmarkSeasons(saved), account.ramadan));
    },
    [setDaily, setRamadan],
  );

  return {
    daily,
    ramadan,
    scores, // [{ day, points }]
    completedDays,
    streak: today ? getStreak(completedDays, today) : 0,
    saveDaily,
    saveRamadan,
    matchAccount,
  };
}
