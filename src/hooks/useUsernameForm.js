"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { STORAGE_KEYS } from "@/lib/storageKeys";
import { cleanUsername, getUsernameError } from "@/lib/username";
import { renameGuest } from "@/services/guest";
import { saveUsername, suggestUsernames } from "@/services/profile";
import { useAuth } from "./useAuth";
import { useDisplayName } from "./useDisplayName";
import { useLocalStorage } from "./useLocalStorage";

const HOME = "/home";

// Signed-in people save their name to their account. Guests keep it on their device.
export function useUsernameForm() {
  const router = useRouter();
  const { user, isGuest, isLoading } = useAuth();
  const currentName = useDisplayName();
  const [, setGuestName] = useLocalStorage(STORAGE_KEYS.guestName, "");
  const [typed, setTyped] = useState(null); // null = nothing typed yet
  const [error, setError] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [isSaving, setIsSaving] = useState(false);

  // Starts with the name they already have, including one chosen as a guest.
  const value = typed ?? currentName;

  function setValue(next) {
    setTyped(next);
    setError(null);
    setSuggestions([]);
  }

  async function submit() {
    const invalid = getUsernameError(value);
    if (invalid) {
      setError(invalid);
      return;
    }

    if (user) {
      setIsSaving(true);
      const result = await saveUsername(user.id, value);
      if (result.isTaken) setSuggestions(await suggestUsernames(value));
      setIsSaving(false);
      if (result.error) {
        setError(result.error);
        return;
      }
    } else {
      if (!setGuestName(cleanUsername(value))) {
        setError("This browser won't save your name. Sign in with Google to play.");
        return;
      }
      renameGuest(cleanUsername(value)).catch(() => {}); // the next score sends it again
    }
    router.push(HOME);
  }

  function skip() {
    router.push(HOME);
  }

  // Guests need a name to come in. An account is enough without one.
  const canSkip = Boolean(user);

  return { value, error, suggestions, isGuest, isLoading, isSaving, canSkip, setValue, submit, skip };
}
