"use client";

import { DEFAULT_REPEAT } from "@/lib/repeat";
import { STORAGE_KEYS } from "@/lib/storageKeys";
import { useLocalStorage } from "./useLocalStorage";

// const [settings, change] = useRepeatSettings(); change({ times: 5 });
export function useRepeatSettings() {
  const [saved, setSaved] = useLocalStorage(STORAGE_KEYS.repeat, DEFAULT_REPEAT);
  return [
    { ...DEFAULT_REPEAT, ...saved },
    (changes) => setSaved((old) => ({ ...DEFAULT_REPEAT, ...old, ...changes })),
  ];
}
