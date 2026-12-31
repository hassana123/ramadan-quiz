"use client";

import { useEffect, useState } from "react";
import { fetchRamadanTitles } from "@/services/quiz";

// The topic of each open day: { 12: "Surahs of the Qur'an" }. Empty until it loads.
export function useRamadanTitles() {
  const [titles, setTitles] = useState({});

  useEffect(() => {
    const controller = new AbortController();
    fetchRamadanTitles({ signal: controller.signal })
      .then(setTitles)
      .catch(() => {}); // the page works without the topics
    return () => controller.abort();
  }, []);

  return titles;
}
