"use client";

import { useState } from "react";
import { recordActivity } from "@/services/activity";

// const share = useShare();
// share.open({ title, text, url });
// <ShareSheet {...share.sheet} />
export function useShare() {
  const [content, setContent] = useState(null);

  function open(next) {
    setContent(next);
    recordActivity("share");
  }

  return { open, sheet: { content, onClose: () => setContent(null) } };
}
