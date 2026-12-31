"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { getPageAction } from "@/lib/activity";
import { recordActivity } from "@/services/activity";

let hasOpened = false; // once per visit, also when React runs an effect twice

// Counts each visit and the pages people open.
export function useActivity() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname.startsWith("/admin")) return;
    if (!hasOpened) {
      hasOpened = true;
      recordActivity("open");
    }
    const action = getPageAction(pathname);
    if (action) recordActivity(action);
  }, [pathname]);
}
