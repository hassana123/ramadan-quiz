"use client";

import { useEffect, useState } from "react";

// The browser's stopwatch in milliseconds, updated several times a second.
export function useNow() {
  const [now, setNow] = useState(() => performance.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(performance.now()), 200);
    return () => clearInterval(timer);
  }, []);
  return now;
}
