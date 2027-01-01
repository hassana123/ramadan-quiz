"use client";

import { useState } from "react";
import { deleteMyData } from "@/services/account";

// status: "ready", "deleting" or "failed". When it works, the first screen opens.
export function useDeleteData(isGuest) {
  const [status, setStatus] = useState("ready");
  return {
    status,
    async start() {
      setStatus("deleting");
      try {
        await deleteMyData(isGuest);
      } catch {
        setStatus("failed");
      }
    },
  };
}
