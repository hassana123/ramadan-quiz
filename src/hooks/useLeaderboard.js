"use client";

import { useEffect, useState } from "react";
import { fetchLastYearLeaderboard, fetchLeaderboard } from "@/services/leaderboard";
import { useAuth } from "./useAuth";
import { useToday } from "./useToday";

// period: "week", "ramadan" or "last-year". null waits.
// status: "loading", "ready" or "failed". me is the signed-in player's own row, if they have one.
export function useLeaderboard(period) {
  const today = useToday();
  const { user, isLoading } = useAuth();
  const [boards, setBoards] = useState({});
  const key = `${period}:${user?.id}`;

  useEffect(() => {
    if (!today || !period || isLoading) return;
    let isCurrent = true;
    const request =
      period === "last-year" ? fetchLastYearLeaderboard() : fetchLeaderboard(period, today);
    request
      .then((players) => ({ status: "ready", players }))
      .catch(() => ({ status: "failed", players: [] }))
      .then((board) => {
        if (isCurrent) setBoards((saved) => ({ ...saved, [key]: board }));
      });
    return () => {
      isCurrent = false;
    };
  }, [today, period, isLoading, key]);

  const board = boards[key] ?? { status: "loading", players: [] };
  return { ...board, me: board.players.find(({ isMe }) => isMe) };
}
