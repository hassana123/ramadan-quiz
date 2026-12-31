"use client";

import { useState } from "react";
import { SheetScreen } from "@/components/layout/SheetScreen";
import { TopBar } from "@/components/layout/TopBar";
import { Sources } from "@/components/quran/Sources";
import { StatTile } from "@/components/quiz/StatTile";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { useMemorization } from "@/hooks/useMemorization";
import { formatReviewed } from "@/lib/memorization";
import { SurahPicker } from "./SurahPicker";
import { SurahRow } from "./SurahRow";

function ReviewCard({ surah, today }) {
  const count = surah.learned.length;
  return (
    <Card tone="night" className="rounded-[20px] p-4.5">
      <div className="flex justify-between gap-3">
        <div className="font-heading">
          <p className="font-sans text-[0.8125rem] font-medium text-mint">Review today</p>
          <h2 className="mt-1 text-2xl leading-8 font-medium">{surah.name}</h2>
          <p className="text-sm leading-5.5">
            {count} {count === 1 ? "verse" : "verses"}, {formatReviewed(surah.reviewedOn, today)}
          </p>
        </div>
        <span lang="ar" dir="rtl" className="font-arabic text-4xl leading-[1.5]">
          {surah.arabic}
        </span>
      </div>
      <Button variant="leaf" className="mt-3 text-sm" href={`/memorization/session?surah=${surah.number}&review=1`}>
        Review now
      </Button>
    </Card>
  );
}

export function Memorization() {
  const { today, surahs, surahsLearned, versesLearned, streak, review, next, add, remove } =
    useMemorization();
  const [isAdding, setIsAdding] = useState(false);

  const stats = [
    { icon: "check", value: surahsLearned, label: "Surahs learned" },
    { icon: "memory", value: versesLearned, label: "Verses learned" },
    { icon: "flag", value: `${streak} ${streak === 1 ? "day" : "days"}`, label: "In a row" },
  ];

  return (
    <SheetScreen
      className="gap-5 pt-7 pb-4"
      header={
        <div className="w-full pt-6 pb-7">
          <TopBar title="Memorization" />
          <div className="mt-4 grid grid-cols-3 gap-3">
            {stats.map(({ icon, value, label }) => (
              <StatTile
                key={label}
                icon={<Icon name={icon} className="size-6.5 text-star" />}
                value={value}
                label={label}
              />
            ))}
          </div>
        </div>
      }
    >
      {review && <ReviewCard surah={review} today={today} />}

      <section>
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-xl font-medium">Your surahs</h2>
          {surahs.length > 0 && (
            <button
              type="button"
              onClick={() => setIsAdding(true)}
              className="min-h-11 text-sm font-medium text-link focus-visible:outline-3 focus-visible:outline-star"
            >
              Add a surah
            </button>
          )}
        </div>
        {today && surahs.length === 0 && (
          <Card className="mt-3 py-8 text-center">
            <p className="font-medium">Choose your first surah</p>
            <p className="mt-1 text-sm text-muted">
              Listen, hide the words, then say them from memory.
            </p>
          </Card>
        )}
        <ul className="mt-2 space-y-3">
          {surahs.map((surah) => (
            <SurahRow key={surah.number} surah={surah} />
          ))}
        </ul>
      </section>

      <Sources />

      <div className="sticky bottom-0 -mx-4 mt-auto bg-linear-to-t from-page from-70% to-transparent px-4 pt-6 pb-5">
        {next ? (
          <Button variant="dark" fullWidth href={`/memorization/session?surah=${next.number}`}>
            {next.learned.length > 0 ? "Continue" : "Start"} {next.name}
          </Button>
        ) : (
          <Button variant="dark" fullWidth onClick={() => setIsAdding(true)}>
            Add a surah
          </Button>
        )}
      </div>
      <SurahPicker
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
        surahs={surahs}
        onAdd={add}
        onRemove={remove}
      />
    </SheetScreen>
  );
}
