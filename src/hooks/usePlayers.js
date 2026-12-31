"use client";

import { useEffect, useState } from "react";
import { fetchPlayers, PLAYERS_PER_PAGE, setPlayerHidden } from "@/services/admin";
import { useRequest } from "./useRequest";

const PAUSE_MS = 300; // waits for a pause in typing before it searches

// The list of players, with searching, sorting and pages.
export function usePlayers() {
  const [text, setText] = useState("");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(0);
  const [message, setMessage] = useState("");
  const [savingId, setSavingId] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(text.trim());
      setPage(0);
    }, PAUSE_MS);
    return () => clearTimeout(timer);
  }, [text]);

  const { status, data, reload } = useRequest(JSON.stringify([search, sortBy, page]), () =>
    fetchPlayers({ search, sortBy, page }),
  );
  const total = data?.total ?? 0;

  async function setHidden({ id, username }, isHidden) {
    setSavingId(id);
    setMessage("");
    try {
      await setPlayerHidden(id, isHidden);
      setMessage(
        isHidden
          ? `${username} is hidden from the leaderboard.`
          : `${username} is back on the leaderboard.`,
      );
      reload();
    } catch {
      setMessage(`We couldn't change ${username}. Please try again.`);
    } finally {
      setSavingId(null);
    }
  }

  return {
    status,
    reload,
    hasLoaded: data !== null,
    players: data?.players ?? [],
    total,
    page,
    pages: Math.max(1, Math.ceil(total / PLAYERS_PER_PAGE)),
    setPage,
    text,
    setText,
    search,
    sortBy,
    setSortBy: (value) => {
      setSortBy(value);
      setPage(0);
    },
    message,
    savingId,
    setHidden,
  };
}
