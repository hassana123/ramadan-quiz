"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { listenToSaved, parseSaved, readSaved, readText, writeSaved } from "@/lib/savedItems";

// const [name, setName] = useLocalStorage("hallaly:name", "");
// Saves a guest's data on their device. setName also accepts (old) => new.
// It gives false when nothing could be saved.
export function useLocalStorage(key, initialValue) {
  const text = useSyncExternalStore(
    listenToSaved,
    () => readText(key),
    () => null,
  );
  const value = useMemo(() => parseSaved(text, initialValue), [text, initialValue]);

  const setValue = useCallback(
    (next) =>
      writeSaved(key, typeof next === "function" ? next(readSaved(key, initialValue)) : next),
    [key, initialValue],
  );

  return [value, setValue];
}
