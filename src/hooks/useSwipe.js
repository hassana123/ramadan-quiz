"use client";

import { useRef } from "react";

const SHORTEST = 60; // pixels

// <div {...useSwipe({ onLeft, onRight })}> for a finger moving sideways across it.
export function useSwipe({ onLeft, onRight }) {
  const start = useRef(null);
  return {
    onTouchStart({ touches }) {
      start.current = touches.length === 1 ? { x: touches[0].clientX, y: touches[0].clientY } : null;
    },
    onTouchEnd({ changedTouches }) {
      if (!start.current) return;
      const x = changedTouches[0].clientX - start.current.x;
      const y = changedTouches[0].clientY - start.current.y;
      start.current = null;
      if (Math.abs(x) < SHORTEST || Math.abs(x) < Math.abs(y) * 1.5) return; // scrolling, not swiping
      if (x < 0) onLeft?.();
      else onRight?.();
    },
  };
}
