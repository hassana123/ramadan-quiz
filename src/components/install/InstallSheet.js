"use client";

import Image from "next/image";
import Link from "next/link";
import appIcon from "@/app/apple-icon.png";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Icon } from "@/components/ui/Icon";
import { SheetTitle } from "@/components/ui/SheetTitle";
import { useAuth } from "@/hooks/useAuth";
import { useCopy } from "@/hooks/useCopy";
import { useDisplayName } from "@/hooks/useDisplayName";
import { getAppUrl } from "@/lib/share";

const ADD = [
  { icon: "addBox", title: "Choose “Add to Home Screen”", detail: "Scroll down the list if you don't see it." },
  { icon: "check", title: "Tap “Add”", detail: "Hallaly is now with your other apps." },
];

const ADDED = { icon: "check", title: "Tap “Install” or “Add”", detail: "Hallaly is now with your other apps." };

// Where to find it in each browser.
const steps = {
  samsung: [
    { icon: "menu", title: "Open the menu", detail: "The three lines at the bottom of the screen." },
    { icon: "addBox", title: "Choose “Add page to”", detail: "Then choose “Home screen”." },
    ADDED,
  ],
  android: [
    { icon: "dots", title: "Open the menu", detail: "The three dots in the corner of your browser." },
    { icon: "addBox", title: "Choose “Install app”", detail: "On some phones it says “Add to Home screen”." },
    ADDED,
  ],
  safari: [
    { icon: "share", title: "Tap Share", detail: "It's at the bottom of Safari. On newer iPhones, tap ••• first." },
    ...ADD,
  ],
  chrome: [{ icon: "share", title: "Tap Share", detail: "It's at the top, next to the address." }, ...ADD],
  other: [{ icon: "share", title: "Tap Share", detail: "It's next to the address, or in the browser's menu." }, ...ADD],
};

function Steps({ way }) {
  return (
    <ol className="mt-5 space-y-2.5">
      {steps[way].map(({ icon, title, detail }, index) => (
        <li key={title} className="flex items-center gap-4 rounded-[20px] bg-mist/50 px-4 py-3">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white text-night shadow-[0_3px_0_var(--color-mist)]">
            <Icon name={icon} />
          </span>
          <span>
            <span className="block font-medium">
              {index + 1}. {title}
            </span>
            <span className="block text-sm text-muted">{detail}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

const browsers = { "in-app-android": "Chrome", "in-app-iphone": "Safari" };
const iPhoneWays = ["safari", "chrome", "other"];

// Pages opened inside another app can't be added, so this sends people to their browser.
function OpenInBrowser({ browser }) {
  const { result, copy } = useCopy();
  return (
    <div className="mt-5">
      <p className="rounded-[20px] bg-mist/50 px-4 py-3 text-sm leading-6">
        You opened Hallaly inside another app. Copy the link, paste it in {browser}, and add it
        from there.
      </p>
      <Button variant="dark" fullWidth className="mt-4" onClick={() => copy(getAppUrl())}>
        {result === "copied" ? "Link copied" : "Copy link"}
      </Button>
      {result === "failed" && (
        <p role="alert" className="mt-4 text-center text-sm">
          It didn&apos;t copy. Type this in {browser}: {getAppUrl()}
        </p>
      )}
    </div>
  );
}

// An iPhone keeps the app's data apart from the browser's, so a guest starts again there.
function KeepNote() {
  const { user, isGuest } = useAuth();
  const name = useDisplayName();
  if (!user && !name) return null; // someone new has nothing to keep yet
  return (
    <p className="mt-4 text-center text-sm leading-6 text-muted">
      {isGuest ? (
        <>
          The app starts fresh, without your guest points.{" "}
          <Link href="/?signin=1" className="font-medium text-night underline underline-offset-4">
            Sign in first
          </Link>{" "}
          to keep them.
        </>
      ) : (
        "Sign in again when you open the app, and your points will be there."
      )}
    </p>
  );
}

function Content({ way, onClose, onInstall }) {
  return (
    <div className="px-5 pt-6 pb-8">
      <SheetTitle onClose={onClose}>Get the Hallaly app</SheetTitle>
      <div className="mt-3 flex items-center gap-4">
        <Image src={appIcon} alt="" className="size-16 rounded-2xl" />
        <p className="text-sm leading-6">
          Open it from your home screen, full screen and free. No app store needed.
        </p>
      </div>
      {way === "offer" && (
        <Button variant="dark" fullWidth className="mt-6" icon={<Icon name="download" />} onClick={onInstall}>
          Install
        </Button>
      )}
      {browsers[way] && <OpenInBrowser browser={browsers[way]} />}
      {steps[way] && (
        <>
          <Steps way={way} />
          {iPhoneWays.includes(way) && <KeepNote />}
        </>
      )}
    </div>
  );
}

// Open it with useInstall.
export function InstallSheet({ isOpen, onClose, ...content }) {
  return (
    <Dialog isOpen={isOpen} onClose={onClose} label="Get the Hallaly app" place="sheet">
      <Content onClose={onClose} {...content} />
    </Dialog>
  );
}
