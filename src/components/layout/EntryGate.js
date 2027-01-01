"use client";

import { useEntry } from "@/hooks/useEntry";
import { NightScreen } from "./NightScreen";

// Put it around what's on a page that needs an account or a guest name.
// Use it in page.js, not layout.js: Next.js needs a layout to always include its page.
export function EntryGate({ children }) {
  const { canEnter } = useEntry();
  return canEnter ? children : <NightScreen />;
}
