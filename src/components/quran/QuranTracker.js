"use client";

import Link from "next/link";
import { useState } from "react";
import { QuickAdd } from "@/components/home/QuickAdd";
import { SheetScreen } from "@/components/layout/SheetScreen";
import { TopBar } from "@/components/layout/TopBar";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Switch } from "@/components/ui/Switch";
import { useQuran } from "@/hooks/useQuran";
import { ProgressRing } from "./ProgressRing";
import { ReadingRow } from "./ReadingRow";

const views = [
  { value: "surah", text: "Surah" },
  { value: "juz", text: "Juz" },
];
const FIRST_ROWS = 5;

// Starts one row before the place someone has reached.
function getNearby(rows) {
  const current = rows.findIndex(({ status }) => status === "reading");
  const start = Math.min(Math.max(0, current - 1), rows.length - FIRST_ROWS);
  return rows.slice(start, start + FIRST_ROWS);
}

export function QuranTracker() {
  const quran = useQuran();
  const [view, setView] = useState("surah");
  const [showsAll, setShowsAll] = useState(false);
  const [isLogging, setIsLogging] = useState(false);
  const { next, goal } = quran;

  const rows =
    view === "surah"
      ? quran.surahs.map((surah) => ({
          number: surah.number,
          title: surah.name,
          detail: `${surah.verses} verses`,
          arabic: surah.arabic,
          status: surah.status,
          href: `/quran/read?page=${surah.startPage}&surah=${surah.number}`,
        }))
      : quran.juzs.map((juz) => ({
          number: juz.number,
          title: `Juz ${juz.number}`,
          detail: `Starts at ${juz.surahName}, verse ${juz.verse}`,
          status: juz.status,
          href: `/quran/read?page=${juz.startPage}`,
        }));

  return (
    <SheetScreen
      hasNav
      className="gap-4 pt-7 pb-4"
      header={
        <div className="w-full pt-6 pb-8">
          <TopBar title="Qur'an tracker">
            <Link
              href="/quran/goal"
              aria-label="Change your goal"
              className="grid size-11 place-items-center rounded-full focus-visible:outline-3 focus-visible:outline-star"
            >
              <Icon name="pencil" />
            </Link>
          </TopBar>
          <div className="mt-4 flex items-center gap-5 px-2">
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
      <Card tone="night" className="flex min-h-24 items-center justify-between gap-3 rounded-[20px]">
        <div className="font-heading">
          <p className="text-[0.8125rem] text-mint">Up next: Juz {next.juz}</p>
          <p className="mt-1 text-lg font-medium">
            Surah {next.surah.name}, verse {next.verse}
          </p>
        </div>
        <span lang="ar" dir="rtl" className="font-arabic text-3xl leading-[1.7]">
          {next.surah.arabic}
        </span>
      </Card>

      <div className="mt-2 flex items-center justify-between gap-4">
        <h2 className="font-heading text-xl font-medium">{view === "surah" ? "Surahs" : "Juz"}</h2>
        <Switch label="Show" options={views} value={view} onChange={setView} tone="page" className="w-48" />
      </div>
      <ul>
        {(showsAll ? rows : getNearby(rows)).map((row) => (
          <ReadingRow key={row.number} {...row} />
        ))}
      </ul>
      <Button variant="link" className="text-sm text-link" onClick={() => setShowsAll(!showsAll)}>
        {showsAll ? "Show less" : `Show all ${rows.length}`}
      </Button>

      <div className="sticky bottom-(--nav-height) -mx-4 mt-auto bg-linear-to-t from-page from-70% to-transparent px-4 pt-6 pb-5">
        <Button variant="dark" fullWidth href="/quran/read">
          Read page {quran.nextPage}
        </Button>
        <button
          type="button"
          onClick={() => setIsLogging(true)}
          className="mx-auto mt-3 block min-h-11 text-sm font-medium text-link underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-star"
        >
          I read somewhere else
        </button>
      </div>
      <QuickAdd isOpen={isLogging} onClose={() => setIsLogging(false)} onlyQuran />
    </SheetScreen>
  );
}
