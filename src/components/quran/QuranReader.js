"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useEffectEvent, useState } from "react";
import { SheetScreen } from "@/components/layout/SheetScreen";
import { TopBar } from "@/components/layout/TopBar";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Pager } from "@/components/ui/Pager";
import { useQuranReader } from "@/hooks/useQuranReader";
import { useReaderSettings } from "@/hooks/useReaderSettings";
import { useSwipe } from "@/hooks/useSwipe";
import { useAuth } from "@/hooks/useAuth";
import { useToday } from "@/hooks/useToday";
import { useBookmarks } from "@/hooks/useBookmarks";
import { useListening } from "@/hooks/useListening";
import { cn } from "@/lib/cn";
import { getSurah, PAGES } from "@/lib/quran";
import { getPageJuz } from "@/lib/reader";
import { ListenBar } from "./ListenBar";
import { ListenSettings } from "./ListenSettings";
import { PageText } from "./PageText";
import { ReaderSettings } from "./ReaderSettings";
import { Sources } from "./Sources";
import { VerseSheet } from "./VerseSheet";

const TRACKER = "/quran";
const PAGE_NAMES = Array.from({ length: PAGES }, (_, index) => `Page ${index + 1}`);
const linkLook =
  "min-h-11 px-1 font-medium underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-star";

const papers = {
  white: "[--frame:var(--color-frame-white)] [--paper:var(--color-page)] [--sign:var(--color-leaf-dark)] text-night",
  cream: "[--frame:var(--color-frame-cream)] [--paper:var(--color-paper-cream)] [--sign:var(--color-coin-dark)] text-words-cream",
  night: "[--frame:var(--color-frame-night)] [--paper:var(--color-paper-night)] [--sign:var(--color-gold)] text-words-night",
};
const turns = { next: "motion-safe:animate-turn-next", back: "motion-safe:animate-turn-back" };

function TodaysPages({ read, goal }) {
  return (
    <div className="mt-3">
      <p role="status" className="text-center text-sm text-mint">
        {read} of {goal} pages today
      </p>
      <div aria-hidden="true" className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/20">
        <div className="h-full rounded-full bg-star" style={{ width: `${Math.min(100, (read / goal) * 100)}%` }} />
      </div>
    </div>
  );
}

// The bottom of the page: count it, or say why it won't count.
function PageActions({ reader, variant }) {
  const { place, page, nextPage, canUndo, markRead, undo, goTo } = reader;

  if (place === "next") {
    return (
      <Button variant={variant} fullWidth onClick={markRead}>
        I&apos;ve read this page
      </Button>
    );
  }
  return (
    <>
      <p className="mb-2 flex min-h-11 flex-wrap items-center justify-center gap-x-1 text-center text-sm">
        {place === "read" ? (
          <>
            <Icon name="check" className="size-5 text-(--sign) [stroke-width:2.6]" />
            You&apos;ve read this page.
            {canUndo && (
              <button type="button" onClick={undo} className={linkLook}>
                Undo
              </button>
            )}
          </>
        ) : (
          <>
            Reading here isn&apos;t counted.
            <button type="button" onClick={() => goTo(nextPage)} className={linkLook}>
              Go to my page, {nextPage}
            </button>
          </>
        )}
      </p>
      {page < PAGES && (
        <Button variant={variant} fullWidth onClick={() => goTo(page + 1)}>
          Next page
        </Button>
      )}
    </>
  );
}

function Finished() {
  return (
    <div className="my-auto py-16 text-center">
      <h2 className="font-heading text-[1.75rem] font-medium">Masha Allah!</h2>
      <p className="mt-3 mb-8 leading-6">You&apos;ve read the whole Qur&apos;an.</p>
      <Button variant="dark" fullWidth href={TRACKER}>
        See my progress
      </Button>
    </div>
  );
}

function Reader({ openPage, openSurah, openVerse, listens }) {
  const reader = useQuranReader(openPage);
  const listening = useListening({ page: reader.page, onTurnPage: reader.goTo });
  const { isSaved, toggle } = useBookmarks();
  const [tapped, setTapped] = useState(null);
  const [settings, changeSettings] = useReaderSettings();
  const [isEditing, setIsEditing] = useState(false);
  const [isChoosing, setIsChoosing] = useState(false); // how to listen
  const { page, turn, sections, status, texts } = reader;
  const variant = settings.paper === "night" ? "light" : "dark";
  // Arabic books open from the right, so the next page comes from the left.
  const swipe = useSwipe({
    onRight: () => page < PAGES && reader.goTo(page + 1),
    onLeft: () => page > 1 && reader.goTo(page - 1),
  });

  const heard = listening.verse && `${listening.verse.surah.number}:${listening.verse.verse}`;
  const linked = openVerse ? `${openSurah}:${openVerse}` : null;
  const current = heard ?? linked;

  function listen(from) {
    window.history.replaceState(null, "", `?page=${page}`); // the verse someone came for is done
    listening.start(from);
  }

  // Someone who came to listen hears it straight away.
  const startFromAddress = useEffectEvent(() => listen({ surah: getSurah(openSurah), verse: openVerse }));
  useEffect(() => {
    if (listens) startFromAddress();
  }, [listens]);

  // Keeps the verse someone hears, or came for, on the screen.
  useEffect(() => {
    if (status === "ready" && current) {
      document.getElementById(`verse-${current}`)?.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  }, [status, page, current]);

  // A surah can start halfway down the page it was opened on.
  const isLowerDown = Boolean(openSurah) && !openVerse && sections[0].surah.number !== openSurah;
  useEffect(() => {
    if (status === "ready" && isLowerDown) {
      document.getElementById(`surah-${openSurah}`)?.scrollIntoView();
    }
  }, [status, isLowerDown, openSurah]);

  return (
    <SheetScreen
      className="gap-6 pt-9 pb-4"
      paper={cn("bg-(--paper)", papers[settings.paper])}
      header={
        <div className="w-full pt-6 pb-7 short:pt-4 short:pb-5">
          <TopBar title={sections[0].surah.name} href={TRACKER}>
            <button
              type="button"
              aria-label="Reading settings"
              onClick={() => setIsEditing(true)}
              className="grid size-11 place-items-center rounded-full border-2 border-white/35 font-heading focus-visible:outline-3 focus-visible:outline-star"
            >
              Aa
            </button>
          </TopBar>
          <div className="mt-4">
            <Pager
              unit="page"
              text={`Page ${page}, Juz ${getPageJuz(page)}`}
              options={PAGE_NAMES}
              position={page - 1}
              onMove={(index) => reader.goTo(index + 1)}
            />
          </div>
          <TodaysPages read={reader.pagesToday} goal={reader.pagesPerDay} />
        </div>
      }
    >
      {reader.hasFinished ? (
        <Finished />
      ) : (
        <>
          {status === "loading" && (
            <p role="status" className="py-16 text-center">
              Opening the page...
            </p>
          )}
          {status === "failed" && (
            <div className="py-16 text-center">
              <p role="alert" className="mb-5">
                We couldn&apos;t open this page. Check your internet and try again.
              </p>
              <Button variant="dark" onClick={reader.retry}>
                Try again
              </Button>
            </div>
          )}
          {status === "ready" && (
            <>
              <div key={page} className={cn("touch-pan-y", turns[turn])} {...swipe}>
                <PageText sections={sections} texts={texts} settings={settings} marks={{ current, isSaved, onOpen: setTapped }} />
                <p aria-hidden="true" className="mt-3 text-center text-xs opacity-70">
                  Swipe right for the next page. Tap a verse to listen or save it.
                </p>
              </div>
              <Sources reciter={listening.reciter.name} hasTransliteration={false} />
              <div className="sticky bottom-0 -mx-4 mt-auto bg-linear-to-t from-(--paper) from-75% to-transparent px-4 pt-6 pb-5">
                {listening.verse && <ListenBar listening={listening} onOpenSettings={() => setIsChoosing(true)} />}
                <div className="flex items-end gap-3">
                  {!listening.verse && (
                    <button
                      type="button"
                      aria-label="Listen to this page"
                      onClick={() => listen({ surah: sections[0].surah, verse: sections[0].from })}
                      className="flex min-h-13 shrink-0 items-center gap-2 rounded-full bg-star pr-5 pl-4 font-heading font-medium text-night shadow-[0_4px_0_var(--color-coin-dark)] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-(--sign) active:translate-y-0.5"
                    >
                      <Icon name="play" filled className="size-5" />
                      Listen
                    </button>
                  )}
                  <div className="min-w-0 flex-1">
                    <PageActions reader={reader} variant={variant} />
                  </div>
                </div>
              </div>
            </>
          )}
        </>
      )}
      <audio {...listening.audioProps} />
      <VerseSheet
        verse={tapped}
        isSaved={Boolean(tapped) && isSaved(`${tapped.surah.number}:${tapped.verse}`)}
        onSave={() => toggle(`${tapped.surah.number}:${tapped.verse}`)}
        onListen={() => {
          listen({ surah: tapped.surah, verse: tapped.verse });
          setTapped(null);
        }}
        onClose={() => setTapped(null)}
      />
      <ListenSettings isOpen={isChoosing} onClose={() => setIsChoosing(false)} listening={listening} />
      <ReaderSettings
        isOpen={isEditing}
        onClose={() => setIsEditing(false)}
        settings={settings}
        onChange={changeSettings}
      />
    </SheetScreen>
  );
}

const Opening = () => <SheetScreen header={<TopBar title="Qur'an" href={TRACKER} />} />;

// Opens the next page to read, or the one in the address: /quran/read?page=604&surah=112&verse=2
// With &listen=1 it recites from that verse.
function OpenReader() {
  const today = useToday();
  const { isLoading } = useAuth(); // whose progress it is
  const address = useSearchParams();
  const [openPage, openSurah, openVerse] = ["page", "surah", "verse"].map((name) => Number(address.get(name)));

  if (!today || isLoading) return <Opening />;
  const listens = address.has("listen") && openVerse >= 1 && openVerse <= getSurah(openSurah)?.verses;
  return <Reader openPage={openPage} openSurah={openSurah} openVerse={openVerse} listens={listens} />;
}

export function QuranReader() {
  return (
    <Suspense fallback={<Opening />}>
      <OpenReader />
    </Suspense>
  );
}
