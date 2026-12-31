"use client";

import { useEffect, useState } from "react";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { signInWithGoogle, signOut, watchUser } from "@/services/auth";

// const { user, isGuest, isLoading, signInWithGoogle, signOut } = useAuth();
// Use it to decide what to show. The database rules protect the data itself.
export function useAuth() {
  // undefined = still checking, null = guest
  const [user, setUser] = useState(isSupabaseConfigured ? undefined : null);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    return watchUser(setUser);
  }, []);

  return {
    user: user ?? null,
    isLoading: user === undefined,
    isGuest: user === null,
    canSignIn: isSupabaseConfigured,
    signInWithGoogle,
    signOut,
  };
}
