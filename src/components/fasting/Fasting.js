"use client";

import { useState } from "react";
import { SheetScreen } from "@/components/layout/SheetScreen";
import { TopBar } from "@/components/layout/TopBar";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { useFasting } from "@/hooks/useFasting";
import { DaySheet } from "./DaySheet";
import { MakeUpCard } from "./MakeUpCard";
import { MoonCalendar } from "./MoonCalendar";

const arrow =
  "grid size-11 place-items-center rounded-full focus-visible:outline-3 focus-visible:outline-star disabled:opacity-25";

function getSummary({ startsIn, fasted, missed, days }) {
  if (startsIn > 0) return `Begins in ${startsIn} ${startsIn === 1 ? "day" : "days"}`;
  if (fasted + missed === 0) return "Tap a moon to mark that day";
  return `${fasted} of ${days.length} fasted${missed ? ` · ${missed} to make up` : ""}`;
}

// Ramadan as its moons. Every day fasted lights one.
export function Fasting() {
  const fasting = useFasting();
  const [openDay, setOpenDay] = useState(null);

  if (!fasting.isReady) return <SheetScreen header={<TopBar title="Fasting" />} />;

  const { days, isRamadan, year, mark, showBefore, showAfter } = fasting;
  const today = days.find(({ isToday }) => isToday);

  return (
    <SheetScreen
      className="gap-5 pt-8 pb-10"
      art={<div className="absolute inset-0 bg-star-tiles opacity-40" />}
      header={
        <div className="w-full pt-6 pb-6">
          <TopBar title="Fasting" />
          <div className="mt-3 flex items-center justify-between">
            <button type="button" aria-label="The Ramadan before" onClick={showBefore} className={arrow}>
              <Icon name="left" className="size-5" />
            </button>
            <div className="text-center" aria-live="polite">
              <h2 className="font-heading text-xl font-medium">Ramadan {year}</h2>
              <p className="text-sm text-mint">{getSummary(fasting)}</p>
            </div>
            <button
              type="button"
              aria-label="The Ramadan after"
              disabled={!showAfter}
              onClick={showAfter ?? undefined}
              className={arrow}
            >
              <Icon name="right" className="size-5" />
            </button>
          </div>
          <div className="mt-3">
            <MoonCalendar days={days} onOpen={setOpenDay} />
          </div>
          {isRamadan && today && !today.state && (
            <div className="mt-4 rounded-3xl bg-white/12 p-4 text-center">
              <p className="mb-3 font-heading font-medium">Are you fasting today?</p>
              <div className="flex gap-3">
                <Button variant="gold" className="flex-1" onClick={() => mark(today.key, "fasted")}>
                  Yes, I am
                </Button>
                <Button variant="outline" className="flex-1" onClick={() => mark(today.key, "missed")}>
                  Not today
                </Button>
              </div>
            </div>
          )}
        </div>
      }
    >
      <MakeUpCard fasting={fasting} />
      <p className="flex items-start gap-3 px-1 text-sm leading-5.5 text-muted">
        <Icon name="lock" className="size-5 shrink-0" />
        Only you can see this. It gives no points and is never on the leaderboard.
      </p>
      <DaySheet day={openDay} onClose={() => setOpenDay(null)} onMark={mark} />
    </SheetScreen>
  );
}
