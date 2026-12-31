"use client";

import { DEFAULT_READER } from "@/lib/reader";
import { STORAGE_KEYS } from "@/lib/storageKeys";
import { useLocalStorage } from "./useLocalStorage";

// const [settings, change] = useReaderSettings(); change({ size: "large" });
export function useReaderSettings() {
  const [saved, setSaved] = useLocalStorage(STORAGE_KEYS.reader, DEFAULT_READER);
  return [
    { ...DEFAULT_READER, ...saved },
    (changes) => setSaved((old) => ({ ...DEFAULT_READER, ...old, ...changes })),
  ];
}
