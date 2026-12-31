"use client";

import { useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { STORAGE_KEYS } from "@/lib/storageKeys";
import { useAuth } from "./useAuth";
import { useLocalStorage } from "./useLocalStorage";

const subscribe = () => () => {};

// Whether someone may come in: they are signed in, or they are a guest with a name.
// Everyone else goes to the welcome screen. canEnter is false while this is still being checked.
export function useEntry() {
  const router = useRouter();
  const { user, isGuest } = useAuth();
  const [guestName] = useLocalStorage(STORAGE_KEYS.guestName, "");
  // The name on this device can't be read until the page is running in the browser.
  const isInBrowser = useSyncExternalStore(subscribe, () => true, () => false);
  const canEnter = isInBrowser && Boolean(user || (isGuest && guestName));
  const isStranger = isInBrowser && isGuest && !guestName;

  useEffect(() => {
    if (isStranger) router.replace("/");
  }, [isStranger, router]);

  return { canEnter };
}
