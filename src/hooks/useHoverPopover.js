"use client";

import { useEffect, useRef } from "react";

const CLOSE_DELAY = 250; // time to move the mouse from the button to the popover

// Opens a popover while the mouse is over it or its button.
// A click or tap keeps it open until Escape or a click outside.
export function useHoverPopover({ onClose } = {}) {
  const popoverRef = useRef(null);
  const timer = useRef(null);
  const isPinned = useRef(false);

  useEffect(() => () => clearTimeout(timer.current), []);

  return {
    areaProps: {
      onPointerEnter(event) {
        if (event.pointerType !== "mouse") return;
        clearTimeout(timer.current);
        if (!popoverRef.current.matches(":popover-open")) popoverRef.current.showPopover();
      },
      onPointerLeave(event) {
        if (event.pointerType !== "mouse" || isPinned.current) return;
        timer.current = setTimeout(() => popoverRef.current?.hidePopover(), CLOSE_DELAY);
      },
      onClick() {
        clearTimeout(timer.current);
        isPinned.current = true;
      },
    },
    popoverProps: {
      ref: popoverRef,
      popover: "auto",
      onToggle(event) {
        if (event.newState !== "closed") return;
        isPinned.current = false;
        onClose?.();
      },
    },
  };
}
