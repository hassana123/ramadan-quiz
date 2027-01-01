"use client";

import { useEffect, useState } from "react";
import { canSaveFiles, isQuranSaved, saveQuran } from "@/services/offline";

// Keeping the Qur'an on the phone.
// status: "checking", "unavailable", "ready" (to save), "saving", "saved" or "failed"
export function useSavedQuran() {
  const [status, setStatus] = useState("checking");
  const [share, setShare] = useState(0); // 0 to 1

  useEffect(() => {
    let isCurrent = true;
    isQuranSaved()
      .catch(() => false)
      .then((isSaved) => {
        if (!isCurrent) return;
        if (isSaved) setStatus("saved");
        else setStatus(canSaveFiles() ? "ready" : "unavailable");
      });
    return () => {
      isCurrent = false;
    };
  }, []);

  async function save() {
    setStatus("saving");
    try {
      await saveQuran(setShare);
      setStatus("saved");
    } catch {
      setStatus("failed");
    }
  }

  return { status, share, save };
}
