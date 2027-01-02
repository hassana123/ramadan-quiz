"use client";

import Link from "next/link";
import { useState } from "react";
import { QuickAdd } from "@/components/home/QuickAdd";
import { SheetScreen } from "@/components/layout/SheetScreen";
import { TopBar } from "@/components/layout/TopBar";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Switch } from "@/components/ui/Switch";
import { TextField } from "@/components/ui/TextField";
import { useBookmarks } from "@/hooks/useBookmarks";
import { useQuran } from "@/hooks/useQuran";
import { searchSurahs } from "@/lib/quran";
import { BookmarkList } from "./BookmarkList";
import { ContinueCard } from "./ContinueCard";
import { JuzGrid } from "./JuzGrid";
import { KhatmLink } from "./KhatmLink";
import { ListenCard } from "./ListenCard";
import { OfflineCard } from "./OfflineCard";
import { ProgressRing } from "./ProgressRing";
import { ReadingRow } from "./ReadingRow";
import { WeekBars } from "./WeekBars";

const views = [
  { value: "surah", text: "Surahs" },
  { value: "juz", text: "Juz" },
  { value: "saved", text: "Saved" },
];
const FIRST_ROWS = 5;

// Starts one row before the place someone has reached.
function getNearby(rows) {
  const current = rows.findIndex(({ status }) => status === "reading");
  const start = Math.min(Math.max(0, current - 1), rows.length - FIRST_ROWS);
  return rows.slice(start, start + FIRST_ROWS);
}

function SurahList({ surahs }) {
  const [text, setText] = useState("");
  const [showsAll, setShowsAll] = useState(false);
  const isSearching = text.trim() !== "";
  const found = searchSurahs(text).map(({ number }) => surahs[number - 1]);
  const nearby = showsAll ? surahs : getNearby(surahs);
  const rows = isSearching ? found : nearby;

  return (
    <div>
      <TextField
        label={<span className="sr-only">Find a surah</span>}
        type="search"
        placeholder="Find a surah by name or number"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      {rows.length === 0 && (
        <p className="py-6 text-center leading-6">
          No surah found. Try another spelling, or{" "}
          <Link href={`/quran/search?for=${encodeURIComponent(text.trim())}`} className="font-medium underline underline-offset-4">
            look in the meanings
          </Link>
          .
        </p>
      )}
      <ul className="mt-2">
        {rows.map(({ number, name, verses, arabic, status, startPage }) => (
          <ReadingRow
            key={number}
            number={number}
            title={name}
            detail={`${verses} verses`}
            arabic={arabic}
            status={status}
            href={`/quran/read?page=${startPage}&surah=${number}`}
          />
        ))}
      </ul>
      {!isSearching && (
        <div className="mt-3 text-center">
          <Button variant="link" className="text-sm text-link" onClick={() => setShowsAll(!showsAll)}>
            {showsAll ? "Show less" : `Show all ${surahs.length}`}
          </Button>
        </div>
      )}
    </div>
  );
}

export function QuranTracker() {
  const quran = useQuran();
  const { bookmarks, toggle } = useBookmarks();
  const [view, setView] = useState("surah");
  const [isLogging, setIsLogging] = useState(false);
  const { next, goal, pagesToday } = quran;

  return (
    <SheetScreen
      hasNav
      className="gap-5 pt-7 pb-8"
      header={
        <div className="w-full pt-6 pb-8 short:pt-4 short:pb-6">
          <TopBar title="Qur'an">
            <Link
              href="/quran/goal"
              aria-label="Change your goal"
              className="grid size-11 place-items-center rounded-full focus-visible:outline-3 focus-visible:outline-star"
            >
              <Icon name="pencil" />
            </Link>
          </TopBar>
          <div className="mt-4 flex items-center gap-5 px-2 short:mt-2">
            <ProgressRing percent={quran.percent} />
            <div className="font-heading">
              <p className="text-2xl font-medium">
                {quran.juzDone} of {goal.juz} juz
              </p>
              <p className="mt-1 min-h-11 text-sm leading-5.5 text-mint">{quran.paceMessage}</p>
            </div>
          </div>
        </div>
      }
    >
      <ContinueCard
        label={quran.nextPage === 1 ? "Start reading" : "Continue reading"}
        surah={next.surah}
        detail={`Verse ${next.verse} · Juz ${next.juz}`}
        share={pagesToday / goal.pagesPerDay}
        shareText={`${pagesToday} of ${goal.pagesPerDay} pages today`}
        action={`Read page ${quran.nextPage}`}
        href="/quran/read"
      >
        <button
          type="button"
          onClick={() => setIsLogging(true)}
          className="mx-auto mt-1 -mb-2 block min-h-11 px-2 text-sm font-medium underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-star"
        >
          I read somewhere else
        </button>
      </ContinueCard>

      <ListenCard />
      <KhatmLink khatm={quran.khatm} />
      <WeekBars days={quran.week} goal={goal.pagesPerDay} streak={quran.streak} />

      <Link
        href="/quran/search"
        className="flex min-h-14 items-center gap-3 rounded-full bg-mist/60 px-5 font-medium text-night focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-star"
      >
        <Icon name="search" className="size-5.5 text-leaf-dark" />
        Search the meanings
        <Icon name="right" className="ml-auto size-5" />
      </Link>

      <Switch label="Show" options={views} value={view} onChange={setView} tone="page" />
      {view === "surah" && <SurahList surahs={quran.surahs} />}
      {view === "juz" && <JuzGrid juzs={quran.juzs} />}
      {view === "saved" && <BookmarkList bookmarks={bookmarks} onRemove={toggle} />}
      <OfflineCard />
      <QuickAdd isOpen={isLogging} onClose={() => setIsLogging(false)} onlyQuran />
    </SheetScreen>
  );
}
