"use client";

import { useEffect, useState } from "react";
import { SheetScreen } from "@/components/layout/SheetScreen";
import { TopBar } from "@/components/layout/TopBar";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Pager } from "@/components/ui/Pager";
import { useQueryParam } from "@/hooks/useQueryParam";
import { useQuranReader } from "@/hooks/useQuranReader";
import { useReaderSettings } from "@/hooks/useReaderSettings";
import { useSwipe } from "@/hooks/useSwipe";
import { useAuth } from "@/hooks/useAuth";
import { useToday } from "@/hooks/useToday";
import { cn } from "@/lib/cn";
import { PAGES } from "@/lib/quran";
import { getPageJuz } from "@/lib/reader";
import { PageText } from "./PageText";
import { ReaderSettings } from "./ReaderSettings";
import { Sources } from "./Sources";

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

function Reader({ openPage, openSurah }) {
  const reader = useQuranReader(openPage);
  const [settings, changeSettings] = useReaderSettings();
  const [isEditing, setIsEditing] = useState(false);
  const { page, turn, sections, status, texts } = reader;
  const variant = settings.paper === "night" ? "light" : "dark";
  // Arabic books open from the right, so the next page comes from the left.
  const swipe = useSwipe({
    onRight: () => page < PAGES && reader.goTo(page + 1),
    onLeft: () => page > 1 && reader.goTo(page - 1),
  });

  // A surah can start halfway down the page it was opened on.
  const isLowerDown = page === openPage && sections[0].surah.number !== openSurah;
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
                <PageText sections={sections} texts={texts} settings={settings} />
                <p aria-hidden="true" className="mt-3 text-center text-xs opacity-70">
                  Swipe right for the next page
                </p>
              </div>
              <Sources hasAudio={false} />
              <div className="sticky bottom-0 -mx-4 mt-auto bg-linear-to-t from-(--paper) from-75% to-transparent px-4 pt-6 pb-5">
                <PageActions reader={reader} variant={variant} />
              </div>
            </>
          )}
        </>
      )}
      <ReaderSettings
        isOpen={isEditing}
        onClose={() => setIsEditing(false)}
        settings={settings}
        onChange={changeSettings}
      />
    </SheetScreen>
  );
}

// Opens the next page to read, or the one in the address: /quran/read?page=604&surah=112
export function QuranReader() {
  const today = useToday();
  const { isLoading } = useAuth(); // whose progress it is
  const openPage = Number(useQueryParam("page"));
  const openSurah = Number(useQueryParam("surah"));

  if (!today || isLoading) return <SheetScreen header={<TopBar title="Qur'an" href={TRACKER} />} />;
  return <Reader openPage={openPage} openSurah={openSurah} />;
}
