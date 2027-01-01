"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { endRoom, fetchMyRoom, leaveRoom } from "@/services/rooms";
import { useAuth } from "./useAuth";

// The pages that show the banner. It stays away from quizzes, reading and the room itself.
const SHOWN_ON = ["/home", "/rooms", "/quiz", "/quran", "/leaderboard", "/menu"];

// The quiz room someone is still in after going to another page, or null.
// close ends it when they created it, and leaves it when they didn't. It gives false if it fails.
export function useMyRoom() {
  const pathname = usePathname();
  const { user } = useAuth();
  const [found, setFound] = useState(null); // { userId, room }
  const userId = user?.id;
  const isShown = Boolean(userId && isSupabaseConfigured && SHOWN_ON.includes(pathname));

  // Looks again on every page, and when they come back to the app.
  useEffect(() => {
    if (!isShown) return;
    let isCurrent = true;
    function look() {
      if (document.visibilityState !== "visible") return;
      fetchMyRoom()
        .then((room) => isCurrent && setFound({ userId, room }))
        .catch(() => {}); // offline: nothing to go back to for now
    }
    look();
    document.addEventListener("visibilitychange", look);
    return () => {
      isCurrent = false;
      document.removeEventListener("visibilitychange", look);
    };
  }, [isShown, pathname, userId]);

  const room = isShown && found?.userId === userId ? found.room : null;

  async function close() {
    try {
      await (room.is_creator ? endRoom : leaveRoom)(room.code);
    } catch ({ message }) {
      if (message !== "room_not_found") return false; // otherwise it's already gone
    }
    setFound(null);
    return true;
  }

  return { room, close };
}
