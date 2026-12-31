"use client";

import { useCallback } from "react";
import { STORAGE_KEYS } from "@/lib/storageKeys";
import { addUnsent, getSendable, removeUnsent } from "@/lib/unsentAnswers";
import { saveAnswers } from "@/services/scores";
import { useAuth } from "./useAuth";
import { useLocalStorage } from "./useLocalStorage";

const NONE = {};

// Sends a player's answers to their account. They stay on the device until the account has them.
export function useSaveAnswers() {
  const { user } = useAuth();
  const [unsent, setUnsent] = useLocalStorage(`${STORAGE_KEYS.unsentAnswers}:${user?.id}`, NONE);

  const send = useCallback(
    async (game, answers) => {
      setUnsent((saved) => addUnsent(saved, game, answers));
      const result = await saveAnswers(game, answers);
      setUnsent((saved) => removeUnsent(saved, game));
      return result;
    },
    [setUnsent],
  );

  // Tries again with whatever is still waiting from today.
  const sendWaiting = (today) =>
    Promise.allSettled(getSendable(unsent, today).map(({ game, answers }) => send(game, answers)));

  return { send, sendWaiting };
}
