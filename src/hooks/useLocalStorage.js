"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

const CHANGED = "hallaly-storage";

function subscribe(onChange) {
  window.addEventListener("storage", onChange); // other tabs
  window.addEventListener(CHANGED, onChange); // this tab
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGED, onChange);
  };
}

function read(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null; // the browser blocks storage
  }
}

function parse(raw, fallback) {
  if (raw === null) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

// const [name, setName] = useLocalStorage("hallaly:name", "");
// Saves a guest's data on their device. setName also accepts (old) => new.
export function useLocalStorage(key, initialValue) {
  const raw = useSyncExternalStore(
    subscribe,
    () => read(key),
    () => null,
  );
  const value = useMemo(() => parse(raw, initialValue), [raw, initialValue]);

  const setValue = useCallback(
    (next) => {
      const resolved =
        typeof next === "function" ? next(parse(read(key), initialValue)) : next;
      try {
        window.localStorage.setItem(key, JSON.stringify(resolved));
      } catch {
        return false; // full or blocked, so nothing was saved
      }
      window.dispatchEvent(new Event(CHANGED));
      return true;
    },
    [key, initialValue],
  );

  return [value, setValue];
}
