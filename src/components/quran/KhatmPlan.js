"use client";

import { useState } from "react";
import { Lantern } from "@/components/deeds/Lantern";
import { SheetScreen } from "@/components/layout/SheetScreen";
import { TopBar } from "@/components/layout/TopBar";
import { Button } from "@/components/ui/Button";
import { StatusMark } from "@/components/ui/StatusMark";
import { Switch } from "@/components/ui/Switch";
import { useAuth } from "@/hooks/useAuth";
import { useQuran } from "@/hooks/useQuran";
import { useToday } from "@/hooks/useToday";
import { formatShortDate } from "@/lib/dates";
import { formatRange, getKhatm, getKhatmMessage, getPlanRamadan, makePlan } from "@/lib/khatm";
import { formatHijriDay } from "@/lib/ramadan";

const FIRST_DAYS = 7;
const plural = (count, unit) => `${count} ${count === 1 ? unit : `${unit}s`}`;

// Five lanterns, one for each prayer. Each is lit when its pages are read.
function PrayerLanterns({ prayers }) {
  return (
    <ol className="grid grid-cols-5 gap-1 text-center">
      {prayers.map(({ name, isDone, count, first, last }) => (
        <li key={name} className="flex flex-col items-center">
          <span aria-hidden="true" className="h-5 w-px bg-white/35" />
          <Lantern isLit={isDone && count > 0} className="w-9" />
          <span className="mt-2 text-xs font-semibold">{name}</span>
          <span className="text-xs text-mint">
            {count === 0 ? "-" : count === 1 ? first : `${first}-${last}`}
          </span>
          {isDone && count > 0 && <span className="sr-only">Read</span>}
        </li>
      ))}
    </ol>
  );
}

function getHeading({ status, isDoneToday, today, perDay }) {
  if (status === "finished") return "Masha Allah, you finished!";
  if (status === "waiting") return `${plural(perDay, "page")} a day`;
  return isDoneToday ? "Today's pages are done" : formatRange(today);
}

function DayRow({ date, text, isDone, isToday }) {
  return (
    <li
      aria-current={isToday ? "date" : undefined}
      className={`flex min-h-15 items-center gap-3 rounded-2xl px-3.5 py-2 ${isToday ? "bg-selected" : ""}`}
    >
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{isToday ? "Today" : formatHijriDay(date)}</span>
        <span className="block text-sm text-muted">{formatShortDate(date)}</span>
      </span>
      <span className="text-right text-sm font-medium">{text}</span>
      <StatusMark isDone={isDone} />
    </li>
  );
}

function Days({ khatm }) {
  const [showsAll, setShowsAll] = useState(false);
  const { past, coming, status, isDoneToday } = khatm;
  const shown = showsAll ? coming : coming.slice(0, FIRST_DAYS);

  return (
    <section>
      <h2 className="font-heading text-lg font-medium">Each day&apos;s pages</h2>
      <p className="mt-1 text-sm leading-5.5 text-muted">
        Miss a day, or read more? The pages left are shared again over the days left.
      </p>
      <ul className="mt-3 space-y-1">
        {showsAll &&
          past.map(({ key, read }) => (
            <DayRow key={key} date={key} isDone={read > 0} text={read > 0 ? `${plural(read, "page")} read` : "No pages"} />
          ))}
        {shown.map((range, index) => {
          const isToday = index === 0 && status === "reading";
          return (
            <DayRow
              key={range.key}
              date={range.key}
              text={formatRange(range)}
              isToday={isToday}
              isDone={isToday && isDoneToday}
            />
          );
        })}
      </ul>
      {(coming.length > FIRST_DAYS || past.length > 0) && (
        <div className="mt-2 text-center">
          <Button variant="link" className="text-sm text-link" onClick={() => setShowsAll(!showsAll)}>
            {showsAll ? "Show less" : `Show all ${past.length + coming.length} days`}
          </Button>
        </div>
      )}
    </section>
  );
}

const screen = (header, children) => (
  <SheetScreen
    className="gap-6 pt-9 pb-8"
    art={<div className="absolute inset-0 bg-star-tiles opacity-40" />}
    header={
      <div className="w-full pt-6 pb-8 short:pt-4 short:pb-6">
        <TopBar title="Finish by Eid" href="/quran" />
        {header}
      </div>
    }
  >
    {children}
  </SheetScreen>
);

function Plan({ khatm, onStop }) {
  const isFinished = khatm.status === "finished";
  return screen(
    <div className="mt-5 text-center">
      <p className="text-sm text-mint">
        {khatm.status === "waiting" ? "From" : `Day ${Math.min(khatm.day, khatm.length)} of ${khatm.length},`}{" "}
        {formatHijriDay(khatm.status === "waiting" ? khatm.start : khatm.coming[0]?.key ?? khatm.end)}
      </p>
      <h1 className="mt-1 font-heading text-[1.75rem] leading-9 font-medium">{getHeading(khatm)}</h1>
      <p className="mx-auto mt-2 max-w-80 text-sm leading-5.5 text-mint">
        {isFinished ? "May Allah accept it from you." : getKhatmMessage(khatm)}
      </p>
      {!isFinished && (
        <div className="mt-3">
          <PrayerLanterns prayers={khatm.prayers} />
        </div>
      )}
    </div>,
    <>
      <Button variant="dark" fullWidth href="/quran/read">
        {isFinished ? "Read again" : "Read now"}
      </Button>
      {!isFinished && <Days khatm={khatm} />}
      <div className="mt-auto text-center">
        <Button variant="link" className="text-sm text-link" onClick={onStop}>
          {isFinished ? "Make a new plan" : "Stop this plan"}
        </Button>
        <p className="text-xs text-muted">The pages you&apos;ve read stay counted.</p>
      </div>
    </>,
  );
}

function NewPlan({ quran, today }) {
  const ramadan = getPlanRamadan(today);
  const isRamadan = ramadan.start <= today;
  const [choice, setChoice] = useState("ramadan");
  const startsIn = isRamadan ? "now" : choice;
  const { totalPages, nextPage, khatm } = quran;
  // What the plan would be, worked out without the pages already read today.
  const preview = getKhatm({
    plan: makePlan({ today, startsIn, totalPages }),
    today,
    pages: { before: totalPages },
  });
  const perPrayer = Math.ceil(preview.perDay / 5);

  return screen(
    <div className="mt-5 text-center">
      <h1 className="mx-auto max-w-80 font-heading text-[1.75rem] leading-9 font-medium">
        {khatm?.status === "over" ? "Eid came first, and that's okay" : "The whole Qur'an, before Eid"}
      </h1>
      <p className="mx-auto mt-2 max-w-80 text-sm leading-5.5 text-mint">
        {khatm?.status === "over"
          ? "What you read still counts. Make a new plan whenever you're ready."
          : "Finishing it is called a khatm. A few pages after each prayer is enough."}
      </p>
    </div>,
    <>
      {!isRamadan && (
        <div>
          <p className="mb-2 font-medium">When do you want to start?</p>
          <Switch
            label="When to start"
            tone="page"
            options={[
              { value: "ramadan", text: "1 Ramadan" },
              { value: "now", text: "Today" },
            ]}
            value={choice}
            onChange={setChoice}
          />
        </div>
      )}
      <section aria-live="polite" className="rounded-[28px] bg-hadith p-5 text-center text-white">
        <p className="text-sm text-mint">
          {formatShortDate(preview.start)} to {formatShortDate(preview.end)}, {plural(preview.length, "day")}
        </p>
        <p className="mt-1 font-heading text-4xl font-medium text-star">{plural(preview.perDay, "page")}</p>
        <p className="mt-1">a day, or up to {perPrayer} after each prayer</p>
        <p className="mt-3 border-t border-white/20 pt-3 text-sm leading-5.5 text-mint">
          {nextPage === 1 ? "You start from page 1." : `You carry on from page ${nextPage}.`} Eid is on{" "}
          {formatShortDate(preview.eid)} by the calendar. If the moon changes it, your plan changes too.
        </p>
      </section>
      <Button variant="dark" fullWidth className="mt-auto" onClick={() => quran.startKhatm(startsIn)}>
        Start my plan
      </Button>
    </>,
  );
}

export function KhatmPlan() {
  const today = useToday();
  const { isLoading } = useAuth(); // whose plan it is
  const quran = useQuran();
  const { khatm } = quran;

  if (!today || isLoading) return screen(null, null);
  if (!khatm || khatm.status === "over") return <NewPlan quran={quran} today={today} />;
  return <Plan khatm={khatm} onStop={quran.stopKhatm} />;
}
