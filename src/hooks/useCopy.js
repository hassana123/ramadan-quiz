"use client";

import { useState } from "react";

// const { result, copy } = useCopy();
// copy(text, field): field is an input that holds the same text, for browsers that
// don't let pages use the clipboard directly. result is null, "copied" or "failed".
export function useCopy() {
  const [result, setResult] = useState(null);

  async function copy(text, field) {
    try {
      await navigator.clipboard.writeText(text);
      setResult("copied");
    } catch {
      field?.select();
      setResult(field && document.execCommand("copy") ? "copied" : "failed");
    }
  }

  return { result, copy };
}
