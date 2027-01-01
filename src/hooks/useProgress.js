"use client";

import { useMemo } from "react";
import { addGuest, changeProgress, getRecordKey, NO_RECORD } from "@/services/progressStore";
import { useAuth } from "./useAuth";
import { useLocalStorage } from "./useLocalStorage";

// const [saved, setSaved] = useProgress(PROGRESS.quran);
// The same as useLocalStorage, but for someone with an account it is saved there too, and is on
// all their devices. A guest's progress moves to their account when they sign in.
export function useProgress(kind) {
  const { user } = useAuth();
  const userId = user?.id;
  const [guest, setGuest] = useLocalStorage(kind.key, undefined);
  const [record] = useLocalStorage(getRecordKey(kind, userId ?? "nobody"), NO_RECORD);

  const value = useMemo(
    () => (userId ? kind.fromItems(addGuest(kind, record, guest).items) : (guest ?? kind.empty)),
    [kind, userId, record, guest],
  );

  function setValue(next) {
    const change = typeof next === "function" ? next : () => next;
    return userId
      ? changeProgress(kind, userId, change)
      : setGuest((old) => change(old ?? kind.empty));
  }

  return [value, setValue];
}
