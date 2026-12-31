"use client";

import { STORAGE_KEYS } from "@/lib/storageKeys";
import { useLocalStorage } from "./useLocalStorage";
import { useUsername } from "./useUsername";

// The account's username, or the name a guest saved on this device. "" when there is none.
export function useDisplayName() {
  const username = useUsername();
  const [guestName] = useLocalStorage(STORAGE_KEYS.guestName, "");
  return username || guestName;
}
