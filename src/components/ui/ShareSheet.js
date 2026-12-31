"use client";

import { useRef } from "react";
import { useCopy } from "@/hooks/useCopy";
import { getShareLinks, isLocalUrl } from "@/lib/share";
import { Button } from "./Button";
import { Dialog } from "./Dialog";
import { Icon } from "./Icon";
import { SharePicture } from "./SharePicture";
import { SheetTitle } from "./SheetTitle";

const messages = {
  copied: "Link copied. Paste it in a message.",
  failed: "Your browser didn't copy it. Press and hold the link to copy it.",
};

const option =
  "flex w-full flex-col items-center gap-2 rounded-2xl py-2 text-xs font-medium focus-visible:outline-3 focus-visible:outline-star";
const circle = "grid size-13 place-items-center rounded-full bg-mist text-night";

function Content({ title, text, url, picture, heading = "Share", onClose }) {
  const field = useRef(null);
  const { result, copy } = useCopy();

  function openPhoneSheet() {
    // Closing the phone's own sheet counts as an error, and needs no message.
    navigator.share({ title, text, url }).catch(() => {});
  }

  return (
    <div className="px-5 pt-6 pb-8">
      <SheetTitle onClose={onClose}>{heading}</SheetTitle>
      {picture ? (
        <>
          <SharePicture picture={picture} />
          <h3 className="mt-3 border-t border-line/20 pt-4 text-sm font-medium">Or send it as text</h3>
        </>
      ) : (
        <p className="mt-3 rounded-2xl bg-mist/50 px-4 py-3 text-sm leading-5.5">{text}</p>
      )}
      <ul className="mt-5 grid grid-cols-3 gap-y-3">
        {getShareLinks({ title, text, url }).map(({ name, icon, href }) => (
          <li key={name}>
            <a href={href} target="_blank" rel="noreferrer" className={option}>
              <span className={circle}>
                <Icon name={icon} />
              </span>
              {name}
            </a>
          </li>
        ))}
        {navigator.share && (
          <li>
            <button type="button" onClick={openPhoneSheet} className={option}>
              <span className={circle}>
                <Icon name="share" />
              </span>
              More apps
            </button>
          </li>
        )}
      </ul>
      <div className="mt-5 flex gap-2">
        <input
          ref={field}
          readOnly
          aria-label="Link"
          value={url}
          onFocus={(event) => event.target.select()}
          className="min-w-0 flex-1 rounded-xl border border-line/50 bg-white px-3 text-sm focus-visible:outline-2 focus-visible:outline-night"
        />
        <Button variant="leaf" onClick={() => copy(url, field.current)}>
          {result === "copied" ? "Copied" : "Copy link"}
        </Button>
      </div>
      <p role="status" className="mt-3 min-h-5 text-sm text-muted">
        {messages[result]}
      </p>
      {isLocalUrl(url) && (
        <p className="text-sm text-muted">
          This is a test link. It only opens on this computer until the app is online.
        </p>
      )}
    </div>
  );
}

// Open it with useShare. content: { heading, title, text, url, picture }
// picture is optional: see makePicture in lib/sharePicture.js.
export function ShareSheet({ content, onClose }) {
  return (
    <Dialog isOpen={content !== null} onClose={onClose} label="Share" place="sheet">
      {content && <Content {...content} onClose={onClose} />}
    </Dialog>
  );
}
