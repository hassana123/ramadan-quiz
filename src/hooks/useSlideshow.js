"use client";

import { useEffect, useState } from "react";

// Moves through `count` pictures by itself. It waits until the next one has loaded, and
// stays on the first for people who asked their device for less movement.
export function useSlideshow(count, seconds) {
  const [turn, setTurn] = useState(0); // how many times it has changed
  const [loaded, setLoaded] = useState([]);
  const next = (turn + 1) % count;
  const isReady = loaded.includes(next);

  useEffect(() => {
    if (!isReady || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => {
      if (!document.hidden) setTurn(turn + 1);
    }, seconds * 1000);
    return () => clearInterval(timer);
  }, [isReady, turn, seconds]);

  return {
    current: turn % count,
    previous: turn > 0 ? (turn - 1) % count : null,
    // Pictures are only fetched when their turn is near.
    isNeeded: (index) => index <= turn + 1,
    markLoaded: (index) =>
      setLoaded((list) => (list.includes(index) ? list : [...list, index])),
  };
}
