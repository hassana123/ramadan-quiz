"use client";

import { useEntry } from "@/hooks/useEntry";
import { NightScreen } from "./NightScreen";

// Put it around pages that need an account or a guest name.
export function EntryGate({ children }) {
  const { canEnter } = useEntry();
  return canEnter ? children : <NightScreen />;
}
