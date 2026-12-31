"use client";

import { useEffect, useState } from "react";
import { makePicture } from "@/lib/sharePicture";
import { useSky } from "./useSky";

// Makes the picture as soon as the sheet opens, so the buttons work at once: phones only
// allow sharing straight after a tap.
export function useSharePicture(picture) {
  const now = useSky();
  const [picked, setSky] = useState(null);
  const [size, setSize] = useState("post");
  const [made, setMade] = useState(null); // { file, url }
  const [status, setStatus] = useState(null); // "copied", "saved" or "failed"
  const sky = picked ?? now;

  useEffect(() => {
    let isCurrent = true;
    let url;
    makePicture(picture, { sky, size })
      .then((file) => {
        if (!isCurrent) return;
        url = URL.createObjectURL(file);
        setMade({ file, url });
      })
      .catch(() => isCurrent && setStatus("failed"));
    return () => {
      isCurrent = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [picture, sky, size]);

  const file = made?.file;
  return {
    url: made?.url,
    fileName: file?.name,
    sky,
    setSky,
    size,
    setSize,
    status,
    canShare: Boolean(file && navigator.canShare?.({ files: [file] })),
    canCopy: Boolean(file && window.ClipboardItem && navigator.clipboard?.write),
    share() {
      // Closing the phone's own sheet counts as an error, and needs no message.
      navigator.share({ files: [file] }).catch(() => {});
    },
    copy() {
      navigator.clipboard.write([new ClipboardItem({ "image/png": file })]).then(
        () => setStatus("copied"),
        () => setStatus("failed"),
      );
    },
    noteSaved: () => setStatus("saved"),
  };
}
