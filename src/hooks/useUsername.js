"use client";

import { useEffect, useState } from "react";
import { getProfile } from "@/services/profile";
import { useAuth } from "./useAuth";

// The account's username. null while loading and for guests, "" when none is chosen yet.
export function useUsername() {
  const { user } = useAuth();
  const [saved, setSaved] = useState(null);
  const userId = user?.id;

  useEffect(() => {
    if (!userId) return;
    let isCurrent = true;
    getProfile(userId).then(({ profile, error }) => {
      if (isCurrent && !error) setSaved({ userId, username: profile?.username ?? "" });
    });
    return () => {
      isCurrent = false;
    };
  }, [userId]);

  return saved && saved.userId === userId ? saved.username : null;
}
