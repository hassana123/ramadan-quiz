"use client";

import { DUAS_ARE_CHECKED } from "@/lib/duas";
import { useAdmin } from "./useAdmin";

// Until the duas are checked, only admins find them in the app.
export function useCanSeeDuas() {
  const { isAdmin } = useAdmin();
  return DUAS_ARE_CHECKED || isAdmin;
}
