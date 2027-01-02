"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { SheetScreen } from "@/components/layout/SheetScreen";
import { TopBar } from "@/components/layout/TopBar";
import { Button } from "@/components/ui/Button";
import { useQuran } from "@/hooks/useQuran";
import { cn } from "@/lib/cn";
import { getGoal, GOALS, PRAYERS } from "@/lib/quran";
import { KhatmLink } from "./KhatmLink";

export function QuranGoal() {
  const router = useRouter();
  const quran = useQuran();
  const [picked, setPicked] = useState(null); // null = the goal they already have
  const goal = picked ? getGoal(picked) : quran.goal;
  const pagesPerPrayer = Math.ceil(goal.pagesPerDay / PRAYERS.length);

  function save(event) {
    event.preventDefault();
    if (picked) quran.setGoal(picked);
    router.push("/quran");
  }

  return (
    <SheetScreen
      className="pt-9 pb-8"
      header={
        <div className="w-full pt-6 pb-9">
          <TopBar title="Qur'an goal" href="/quran" />
        </div>
      }
    >
      <form onSubmit={save} className="flex flex-1 flex-col gap-5">
        <div className="text-center font-heading">
          <h2 className="mx-auto max-w-90 text-[1.7rem] leading-9 font-medium">
            How much would you like to read?
          </h2>
          <p className="mt-3 text-sm text-ink/75">You can change this at any time.</p>
        </div>

        <KhatmLink khatm={quran.khatm} />

        <fieldset className="space-y-3">
          <legend className="sr-only">Your goal</legend>
          {GOALS.map(({ id, title, juz, pagesPerDay }) => {
            const isChosen = id === goal.id;
            return (
              <label
                key={id}
                className={cn(
                  "flex min-h-21 cursor-pointer items-center gap-4 rounded-[20px] border-2 px-4.5 py-3 has-focus-visible:outline-3 has-focus-visible:outline-star",
                  isChosen ? "border-leaf bg-selected" : "border-line/20 bg-white",
                )}
              >
                <input
                  type="radio"
                  name="goal"
                  checked={isChosen}
                  onChange={() => setPicked(id)}
                  className="size-5.5 shrink-0 accent-leaf-dark"
                />
                <span className="flex-1">
                  <span className="block font-medium">{title}</span>
                  <span className="block text-sm text-muted">{juz} juz in Ramadan</span>
                </span>
                <span className="text-right">
                  <strong className="block text-night">{pagesPerDay}</strong>
                  <span className="block text-[0.8125rem] text-muted">pages a day</span>
                </span>
              </label>
            );
          })}
        </fieldset>

        <div className="rounded-[20px] bg-mist/60 p-4">
          <p className="font-semibold text-night">
            That&apos;s {goal.id === "khatm" && "up to "}
            {pagesPerPrayer} {pagesPerPrayer === 1 ? "page" : "pages"} after each prayer
          </p>
          <ul className="mt-3 grid grid-cols-5 gap-2 text-center">
            {PRAYERS.map((prayer) => (
              <li key={prayer} className="rounded-xl bg-white py-2 text-[clamp(0.7rem,3.1vw,0.8125rem)]">
                {prayer}
                <strong className="block text-lg leading-6 text-night">{pagesPerPrayer}</strong>
              </li>
            ))}
          </ul>
        </div>

        <Button type="submit" variant="dark" fullWidth className="mt-auto">
          Save goal
        </Button>
      </form>
    </SheetScreen>
  );
}
