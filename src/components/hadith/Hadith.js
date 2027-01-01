"use client";

import { useState } from "react";
import { SkyScreen } from "@/components/layout/SkyScreen";
import { TopBar } from "@/components/layout/TopBar";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { RoundAction } from "@/components/ui/RoundAction";
import { ShareSheet } from "@/components/ui/ShareSheet";
import { useHadith } from "@/hooks/useHadith";
import { useQuietMoment } from "@/hooks/useQuietMoment";
import { useShare } from "@/hooks/useShare";
import { useSwipe } from "@/hooks/useSwipe";
import { getHadithShare } from "@/lib/hadith";
import { formatHijriDay } from "@/lib/ramadan";
import { HadithWords } from "./HadithWords";
import { SavedHadith } from "./SavedHadith";

const arrow =
  "grid size-11 place-items-center rounded-full focus-visible:outline-3 focus-visible:outline-star disabled:invisible";

function DayPicker({ day, isToday, showEarlier, showLater, backToToday }) {
  if (!day) {
    return (
      <Button variant="link" className="mx-auto text-sm text-mint normal-case" onClick={backToToday}>
        Back to today&apos;s hadith
      </Button>
    );
  }
  return (
    <div className="mx-auto flex items-center gap-2">
      <button type="button" aria-label="The day before" disabled={!showEarlier} onClick={showEarlier} className={arrow}>
        <Icon name="left" className="size-5" />
      </button>
      <p role="status" className="min-w-40 text-center font-heading text-sm text-mint">
        {isToday && "Today, "}
        {formatHijriDay(day)}
      </p>
      <button type="button" aria-label="The day after" disabled={!showLater} onClick={showLater} className={arrow}>
        <Icon name="right" className="size-5" />
      </button>
    </div>
  );
}

// One hadith and a quiet sky. "Quiet moment" hides everything else for 40 seconds.
export function Hadith() {
  const page = useHadith();
  const { hadith, isSaved, saved } = page;
  const quiet = useQuietMoment();
  const share = useShare();
  const [isListOpen, setIsListOpen] = useState(false);
  const swipe = useSwipe({ onLeft: page.showLater, onRight: page.showEarlier });

  return (
    <SkyScreen hasMoon>
      {!quiet.isOn && (
        <>
          <TopBar title="Daily hadith">
            <button
              type="button"
              aria-label="Saved hadith"
              onClick={() => setIsListOpen(true)}
              className="grid size-11 place-items-center rounded-full border-2 border-white/35 focus-visible:outline-3 focus-visible:outline-star"
            >
              <Icon name="bookmark" className="size-5" filled={saved.length > 0} />
            </button>
          </TopBar>
          <div className="mt-4 flex min-h-11 short:mt-1">{hadith && <DayPicker {...page} />}</div>
        </>
      )}

      <div {...(quiet.isOn ? {} : swipe)} className="relative flex flex-1 touch-pan-y flex-col justify-center py-8 short:py-3">
        {quiet.isOn && !quiet.isOver && (
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 m-auto size-80 rounded-full bg-[radial-gradient(closest-side,var(--color-glow),transparent)] motion-safe:animate-breathe"
          />
        )}
        {hadith && (
          <HadithWords
            key={`${page.day}-${hadith.id}`}
            hadith={hadith}
            showsTransliteration={page.showsTransliteration}
          />
        )}
      </div>

      {hadith && !quiet.isOn && (
        <button
          type="button"
          aria-pressed={page.showsTransliteration}
          onClick={page.toggleTransliteration}
          className="mx-auto mb-6 flex min-h-11 short:mb-4 items-center gap-2 rounded-full border border-white/35 px-5 text-sm font-medium focus-visible:outline-3 focus-visible:outline-star aria-pressed:border-star aria-pressed:bg-white/15"
        >
          {page.showsTransliteration && <Icon name="check" className="size-4.5 text-star" />}
          Transliteration
        </button>
      )}

      {quiet.isOn ? (
        <div className="flex min-h-40 flex-col items-center justify-between gap-6 text-center">
          <p
            key={quiet.message}
            role="status"
            className="max-w-80 font-heading text-lg leading-7 motion-safe:animate-appear"
          >
            {quiet.message}
          </p>
          <Button variant="outline" className="min-h-13 rounded-full! px-8" onClick={quiet.stop}>
            {quiet.isOver ? "Back to the hadith" : "Finish"}
          </Button>
        </div>
      ) : (
        <div className="flex items-end justify-center gap-6">
          <RoundAction icon="bookmark" isFilled={isSaved} aria-pressed={isSaved} onClick={page.toggleSaved}>
            {isSaved ? "Saved" : "Save"}
          </RoundAction>
          <RoundAction icon="breath" onClick={quiet.start}>
            Quiet moment
          </RoundAction>
          <RoundAction icon="share" onClick={() => share.open(getHadithShare(hadith))}>
            Share
          </RoundAction>
        </div>
      )}

      <SavedHadith
        isOpen={isListOpen}
        onClose={() => setIsListOpen(false)}
        saved={saved}
        onOpen={(id) => {
          page.openSaved(id);
          setIsListOpen(false);
        }}
      />
      <ShareSheet {...share.sheet} />
    </SkyScreen>
  );
}
