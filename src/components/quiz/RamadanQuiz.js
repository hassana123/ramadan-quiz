"use client";

import { useState } from "react";
import { NightScreen } from "@/components/layout/NightScreen";
import { Button } from "@/components/ui/Button";
import { useRamadanQuiz } from "@/hooks/useRamadanQuiz";
import { useRamadanTitles } from "@/hooks/useRamadanTitles";
import { formatShortDate } from "@/lib/dates";
import { RAMADAN_QUESTIONS } from "@/lib/quizRules";
import { PointsBadge } from "./PointsBadge";
import { getQuizFacts, getResultFacts } from "./quizFacts";
import { QuizHero } from "./QuizHero";
import { RamadanCalendar } from "./RamadanCalendar";
import { RamadanPath } from "./RamadanPath";

function StartButton({ day: { number, isOpen, opensOn, result } }) {
  if (!isOpen) {
    return (
      <Button fullWidth disabled>
        Opens on {formatShortDate(opensOn)}
      </Button>
    );
  }
  return (
    <Button fullWidth href={`/quiz/ramadan/play?day=${number}`}>
      {result ? `Play day ${number} again` : `Start day ${number}`}
    </Button>
  );
}

// The Ramadan quiz: today's quiz first, then the path and calendar of all 30 days.
export function RamadanQuiz() {
  const { season, today, days, doneCount, points, nextDay, isTest } = useRamadanQuiz();
  const titles = useRamadanTitles();
  const [picked, setPicked] = useState(null); // the day someone tapped
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  if (!season) return <NightScreen hasNav />;

  const day = days[(picked ?? today ?? nextDay ?? 1) - 1];
  const topic = titles[day.number];

  return (
    <NightScreen hasNav className="pt-6 pb-0">
      <QuizHero
        title={day.isToday ? "Today's Ramadan quiz" : "Ramadan quiz"}
        subtitle={topic ? `Day ${day.number}: ${topic}` : `Day ${day.number}`}
        facts={day.result ? getResultFacts(day.result) : getQuizFacts(RAMADAN_QUESTIONS)}
        home="/home"
        corner={<PointsBadge points={points} />}
      />
      <div className="mt-6">
        <RamadanPath days={days} selected={day.number} onSelect={setPicked} />
      </div>
      {isTest && (
        <p className="mt-1 text-center text-xs text-mint">Test mode: every day is open</p>
      )}
      <div className="sticky bottom-(--nav-height) -mx-4 mt-auto bg-linear-to-t from-night from-70% to-transparent px-4 pb-5 pt-6">
        <StartButton day={day} />
        <div className="mt-4 flex justify-between gap-4 text-sm">
          <Button variant="link" onClick={() => setIsCalendarOpen(true)}>
            See all the days
          </Button>
          <Button variant="link" href="/rooms">
            Play with friends
          </Button>
        </div>
      </div>
      <RamadanCalendar
        isOpen={isCalendarOpen}
        onClose={() => setIsCalendarOpen(false)}
        days={days}
        doneCount={doneCount}
        selected={day.number}
        onSelect={(number) => {
          setPicked(number);
          setIsCalendarOpen(false);
        }}
      />
    </NightScreen>
  );
}
