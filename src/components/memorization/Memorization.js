"use client";

import { useState } from "react";
import { SheetScreen } from "@/components/layout/SheetScreen";
import { TopBar } from "@/components/layout/TopBar";
import { ContinueCard } from "@/components/quran/ContinueCard";
import { Sources } from "@/components/quran/Sources";
import { StatTile } from "@/components/quiz/StatTile";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { useMemorization } from "@/hooks/useMemorization";
import { formatReviewed } from "@/lib/memorization";
import { StarterSurahs } from "./StarterSurahs";
import { SurahPicker } from "./SurahPicker";
import { SurahRow } from "./SurahRow";

function ReviewCard({ surah, today }) {
  const count = surah.learned.length;
  return (
    <Card tone="plain" className="flex items-center gap-3 border-gold/60! bg-tint-gold/40!">
      <div className="min-w-0 flex-1">
        <h2 className="font-heading font-medium">Keep {surah.name} fresh</h2>
        <p className="text-sm leading-5 text-ink/75">
          {count} {count === 1 ? "verse" : "verses"}, {formatReviewed(surah.reviewedOn, today)}
        </p>
      </div>
      <Button variant="leaf" className="shrink-0 text-sm" href={`/memorization/session?surah=${surah.number}&review=1`}>
        Review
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
      className="gap-5 pt-7 pb-8"
      header={
        <div className="w-full pt-6 pb-7 short:pt-4 short:pb-6">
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
      {next && (
        <ContinueCard
          label={next.learned.length > 0 ? "Continue learning" : "Ready to start"}
          surah={next}
          detail={`${next.verses} verses`}
          share={next.learned.length / next.verses}
          shareText={`${next.learned.length} of ${next.verses} verses learned`}
          action={next.learned.length > 0 ? "Continue" : "Start learning"}
          href={`/memorization/session?surah=${next.number}`}
        />
      )}
      {review && <ReviewCard surah={review} today={today} />}

      <section>
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-xl font-medium">
            {surahs.length > 0 ? "Your surahs" : "Choose your first surah"}
          </h2>
        </div>
        {today && surahs.length === 0 && (
          <>
            <p className="mt-1 text-sm text-muted">
              Listen, hide the words, then say them from memory.
            </p>
            <StarterSurahs onAdd={add} />
          </>
        )}
        <ul className="mt-2 space-y-3">
          {surahs.map((surah) => (
            <SurahRow key={surah.number} surah={surah} />
          ))}
        </ul>
        {today && (
          <button
            type="button"
            onClick={() => setIsAdding(true)}
            className="mt-3 flex min-h-16 w-full items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-leaf font-semibold text-leaf-dark focus-visible:outline-3 focus-visible:outline-star"
          >
            <Icon name="plus" className="size-5" />
            {surahs.length > 0 ? "Add a surah" : "See all surahs"}
          </button>
        )}
      </section>

      <Sources />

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
