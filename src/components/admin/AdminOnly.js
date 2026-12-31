"use client";

import { createContext, use } from "react";

// Whether an admin is signed in. AdminShell sets it.
export const IsAdminContext = createContext(false);

// Put it around what's on an admin page. Everyone else sees the message in AdminShell.
export function AdminOnly({ children }) {
  return use(IsAdminContext) ? children : null;
}
