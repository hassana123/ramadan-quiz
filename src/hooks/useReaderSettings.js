"use client";

import { DEFAULT_READER, readSettings } from "@/lib/reader";
import { STORAGE_KEYS } from "@/lib/storageKeys";
import { useLocalStorage } from "./useLocalStorage";

// How the Qur'an looks, for reading and for memorizing.
// const [settings, change] = useReaderSettings(); change({ size: 130 });
export function useReaderSettings() {
  const [saved, setSaved] = useLocalStorage(STORAGE_KEYS.reader, DEFAULT_READER);
  return [
    readSettings(saved),
    (changes) => setSaved((old) => ({ ...readSettings(old), ...changes })),
  ];
}
