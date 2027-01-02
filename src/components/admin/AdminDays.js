"use client";

import Link from "next/link";
import { useState } from "react";
import { Switch } from "@/components/ui/Switch";
import { useAdminDays } from "@/hooks/useAdminDays";
import { useDayResults } from "@/hooks/useDayResults";
import { useRamadanQuiz } from "@/hooks/useRamadanQuiz";
import { getRepeats } from "@/lib/adminTasks";
import { cn } from "@/lib/cn";
import { formatShortDate } from "@/lib/dates";
import { Badge } from "./Badge";
import { LoadState } from "./LoadState";
import { MoonDates } from "./MoonDates";
import { PageHeader } from "./PageHeader";

const filters = [
  { value: "all", text: "All", matches: () => true },
  { value: "suggested", text: "Not chosen", matches: ({ isChosen }) => !isChosen },
  { value: "chosen", text: "Chosen", matches: ({ isChosen }) => isChosen },
];

function getResultText({ players, average }) {
  const people = `${players.toLocaleString("en")} ${players === 1 ? "person" : "people"} played`;
  return average === null ? people : `${people} · ${Number(average)} of 10 right on average`;
}

function DayCard({ day, title, isChosen, opensOn, isToday, hasRepeats, result }) {
  return (
    <li>
      <Link
        href={`/admin/day?day=${day}`}
        className={cn(
          "flex h-full gap-4 rounded-3xl border bg-white p-4 transition hover:border-leaf-dark focus-visible:outline-3 focus-visible:outline-star",
          isToday ? "border-2 border-leaf-dark" : "border-line/20",
        )}
      >
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-mist font-heading text-lg font-semibold tabular-nums">
          {day}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block leading-5.5 font-semibold wrap-anywhere">{title}</span>
          <span className="mt-0.5 block text-sm text-muted">
            {isToday ? "Today" : formatShortDate(opensOn)}
          </span>
          <span className="mt-2.5 flex flex-wrap gap-1.5 empty:hidden">
            {isChosen && <Badge tone="good">Chosen by you</Badge>}
            {hasRepeats && <Badge tone="waiting">Repeats a question</Badge>}
          </span>
          {result && <span className="mt-2.5 block text-sm">{getResultText(result)}</span>}
        </span>
      </Link>
    </li>
  );
}

export function AdminDays() {
  const { status, days, year, retry } = useAdminDays();
  const { today, days: calendar } = useRamadanQuiz();
  const results = useDayResults(year);
  const [filter, setFilter] = useState("all");

  if (status !== "ready") return <LoadState status={status} onRetry={retry} />;

  const chosen = days.filter(({ isChosen }) => isChosen).length;
  const repeated = new Set(Object.values(getRepeats(days)).flat());
  const shown = days.filter(filters.find(({ value }) => value === filter).matches);

  return (
    <>
      <PageHeader
        title="Ramadan quiz days"
        text="Open a day to choose its topic and questions. Days you haven't chosen use the app's suggestion."
      />
      <MoonDates key={year} year={year} />
      <div className="mb-5 flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        <div className="min-w-0 flex-1 basis-60 sm:max-w-80">
          <p className="text-sm font-medium">
            {chosen} of {days.length} days chosen
          </p>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-mist">
            <div className="h-full rounded-full bg-leaf-dark" style={{ width: `${(chosen / days.length) * 100}%` }} />
          </div>
        </div>
        <Switch label="Show" tone="page" options={filters} value={filter} onChange={setFilter} className="w-full sm:w-88 [&>button]:px-2" />
      </div>
      {shown.length === 0 && <p className="py-10 text-center text-sm">No days here.</p>}
      <ol className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] gap-3 lg:gap-4">
        {shown.map((day) => (
          <DayCard
            key={day.day}
            {...day}
            opensOn={calendar[day.day - 1].opensOn}
            isToday={day.day === today}
            hasRepeats={repeated.has(day.day)}
            result={results[day.day]}
          />
        ))}
      </ol>
    </>
  );
}
