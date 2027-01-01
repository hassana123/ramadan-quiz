"use client";

import { useSharePicture } from "@/hooks/useSharePicture";
import { cn } from "@/lib/cn";
import { PICTURE_SIZES } from "@/lib/sharePicture";
import { SKIES } from "@/lib/sky";
import { Button } from "./Button";
import { Icon } from "./Icon";
import { Switch } from "./Switch";

const messages = {
  copied: "Picture copied. Paste it in a chat.",
  saved: "Picture saved to your downloads.",
  failed: "That didn't work. Try saving the picture instead.",
};

// The colours at the top and the horizon of each sky.
const swatches = {
  night: "from-night-top to-night-low",
  dawn: "from-dawn-top to-dawn-low",
  day: "from-day-top to-day-low",
  dusk: "from-dusk-top to-dusk-low",
};

const saveLook =
  "inline-flex min-h-13 flex-1 items-center justify-center gap-2 rounded-2xl border border-line/50 bg-white px-4 text-sm font-bold focus-visible:outline-3 focus-visible:outline-star";

// Shows the picture, lets people change its sky and shape, and sends it.
export function SharePicture({ picture }) {
  const made = useSharePicture(picture);

  return (
    <div>
      <div className="mt-4 grid h-[min(calc(var(--screen)*0.42),24rem)] place-items-center">
        {made.url ? (
          // next/image can't show a picture that was made in the browser.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={made.url}
            alt={`Picture to share: ${picture.text}`}
            className="h-[min(calc(var(--screen)*0.42),24rem)] w-auto rounded-2xl shadow-lg motion-safe:animate-appear"
          />
        ) : (
          <p role="status" className="text-sm text-muted">
            {made.status === "failed" ? "We couldn't make the picture." : "Making your picture..."}
          </p>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between gap-4">
        <div role="group" aria-label="Sky" className="flex gap-1">
          {SKIES.map(({ value, text }) => (
            <button
              key={value}
              type="button"
              aria-label={text}
              aria-pressed={value === made.sky}
              onClick={() => made.setSky(value)}
              className="group grid size-11 place-items-center rounded-full focus-visible:outline-3 focus-visible:outline-star"
            >
              <span
                className={cn(
                  "size-8 rounded-full bg-linear-to-b ring-offset-2 ring-offset-page group-aria-pressed:ring-2 group-aria-pressed:ring-night",
                  swatches[value],
                )}
              />
            </button>
          ))}
        </div>
        <Switch
          label="Shape"
          tone="page"
          options={PICTURE_SIZES}
          value={made.size}
          onChange={made.setSize}
          className="[&>button]:px-3.5"
        />
      </div>

      <div className="mt-4 flex gap-2.5">
        {made.canShare && (
          <Button
            variant="leaf"
            className="min-h-13 flex-1 rounded-2xl"
            icon={<Icon name="share" className="size-5" />}
            onClick={made.share}
          >
            Share
          </Button>
        )}
        {!made.canShare && made.canCopy && (
          <Button
            variant="leaf"
            className="min-h-13 flex-1 rounded-2xl"
            icon={<Icon name="copy" className="size-5" />}
            onClick={made.copy}
          >
            Copy
          </Button>
        )}
        {made.url && (
          <a href={made.url} download={made.fileName} onClick={made.noteSaved} className={saveLook}>
            <Icon name="download" className="size-5" />
            Save
          </a>
        )}
      </div>
      <p role="status" className="mt-2 min-h-5 text-center text-sm text-muted">
        {made.url && messages[made.status]}
      </p>
    </div>
  );
}
