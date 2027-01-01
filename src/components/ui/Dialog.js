"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";

const places = {
  center: "m-auto w-[min(24rem,calc(100vw-2rem))] rounded-[28px]",
  sheet: "mx-auto mt-auto mb-0 w-full max-w-md rounded-t-[40px]",
};

// The browser's own dialog: it holds focus, and closes on Escape or a tap outside.
// place: "center", or "sheet" for one that sits at the bottom.
export function Dialog({ isOpen, onClose, label, place = "center", children }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
      className={cn(
        "max-h-[calc(var(--screen)-1rem)] overflow-y-auto bg-page p-0 text-ink backdrop:bg-black/65",
        places[place],
      )}
    >
      {isOpen && children}
    </dialog>
  );
}
