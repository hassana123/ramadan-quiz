"use client";

import { useEffect, useState } from "react";
import { fetchIsAdmin } from "@/services/admin";
import { useAuth } from "./useAuth";

// status: "loading", "guest" (not signed in), "denied" or "admin"
// This only decides what to show. The database checks every change itself.
export function useAdmin() {
  const { user, isLoading } = useAuth();
  const [answer, setAnswer] = useState(null); // { userId, isAdmin }
  const userId = user?.id;

  useEffect(() => {
    if (!userId) return;
    let isCurrent = true;
    fetchIsAdmin()
      .catch(() => false)
      .then((isAdmin) => {
        if (isCurrent) setAnswer({ userId, isAdmin });
      });
    return () => {
      isCurrent = false;
    };
  }, [userId]);

  let status = "loading";
  if (!isLoading && !user) status = "guest";
  else if (user && answer?.userId === userId) status = answer.isAdmin ? "admin" : "denied";
  return { status, isAdmin: status === "admin" };
}
