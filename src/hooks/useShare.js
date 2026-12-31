"use client";

import { useState } from "react";

// const share = useShare();
// share.open({ title, text, url });
// <ShareSheet {...share.sheet} />
export function useShare() {
  const [content, setContent] = useState(null);
  return { open: setContent, sheet: { content, onClose: () => setContent(null) } };
}
