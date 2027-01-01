"use client";

import { useSyncExternalStore } from "react";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { signInWithGoogle, signOut, watchUser } from "@/services/auth";

// Every screen shares one answer, so the next page knows it at once.
// undefined = still checking, null = guest
let user = isSupabaseConfigured ? undefined : null;
let stopWatching = null;
const listeners = new Set();

function subscribe(listener) {
  listeners.add(listener);
  if (isSupabaseConfigured) {
    stopWatching ??= watchUser((next) => {
      user = next;
      listeners.forEach((tell) => tell());
    });
  }

  return () => {
    listeners.delete(listener);
    if (listeners.size > 0) return;
    stopWatching?.();
    stopWatching = null;
  };
}

const getUser = () => user;
// The server never knows who it is, and the first drawing in the browser must match it.
const getServerUser = () => (isSupabaseConfigured ? undefined : null);

// const { user, isGuest, isLoading, signInWithGoogle, signOut } = useAuth();
// Use it to decide what to show. The database rules protect the data itself.
export function useAuth() {
  const current = useSyncExternalStore(subscribe, getUser, getServerUser);

  return {
    user: current ?? null,
    isLoading: current === undefined,
    isGuest: current === null,
    canSignIn: isSupabaseConfigured,
    signInWithGoogle,
    signOut,
  };
}
