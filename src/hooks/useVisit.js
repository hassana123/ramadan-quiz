"use client";

import { useEffect, useState } from "react";

// A number that changes each time the person leaves the page.
// Next.js keeps pages in memory, so <Quiz key={visit} /> makes the page start fresh on return.
export function useVisit() {
  const [visit, setVisit] = useState(0);
  useEffect(() => () => setVisit((current) => current + 1), []);
  return visit;
}
