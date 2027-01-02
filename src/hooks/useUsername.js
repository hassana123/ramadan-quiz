"use client";

import { useEffect, useState } from "react";
import { STORAGE_KEYS } from "@/lib/storageKeys";
import { getProfile } from "@/services/profile";
import { useAuth } from "./useAuth";
import { useLocalStorage } from "./useLocalStorage";

// The account's username. null while loading and for guests, "" when none is chosen yet.
// The last known one is kept on the device, for when there is no internet.
export function useUsername() {
  const { user } = useAuth();
  const [saved, setSaved] = useState(null);
  const [last, setLast] = useLocalStorage(STORAGE_KEYS.lastUser, null);
  const userId = user?.id;

  useEffect(() => {
    if (!userId) return;
    let isCurrent = true;
    getProfile(userId).then(({ profile, error }) => {
      if (!isCurrent || error) return;
      const username = profile?.username ?? "";
      setSaved({ userId, username });
      setLast((old) => (old?.id === userId ? { ...old, username } : old));
    });
    return () => {
      isCurrent = false;
    };
  }, [userId, setLast]);

  if (!userId) return null;
  if (saved?.userId === userId) return saved.username;
  return (last?.id === userId && last.username) || null;
}
