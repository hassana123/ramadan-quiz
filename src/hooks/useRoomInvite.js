"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect } from "react";
import { getRoomPath, isRoomCode } from "@/lib/rooms";
import { STORAGE_KEYS } from "@/lib/storageKeys";
import { useAuth } from "./useAuth";
import { useLocalStorage } from "./useLocalStorage";
import { useUsername } from "./useUsername";

const LASTS_MS = 30 * 60 * 1000;

// Remembers the room someone was invited to while they sign in and choose a name.
export function useSaveInvite() {
  const [, setInvite] = useLocalStorage(STORAGE_KEYS.roomInvite, null);
  return useCallback((code) => setInvite({ code, savedAt: Date.now() }), [setInvite]);
}

// Put it on the home page: it takes them on to that room, once.
export function useOpenInvite() {
  const router = useRouter();
  const { user } = useAuth();
  const username = useUsername();
  const [invite, setInvite] = useLocalStorage(STORAGE_KEYS.roomInvite, null);
  const canPlay = Boolean(user && username);

  useEffect(() => {
    if (!invite || !canPlay) return;
    setInvite(null);
    if (isRoomCode(invite.code) && Date.now() - invite.savedAt < LASTS_MS) {
      router.replace(getRoomPath(invite.code));
    }
  }, [invite, canPlay, setInvite, router]);
}
