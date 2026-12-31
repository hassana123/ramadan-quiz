"use client";

import { NightScreen } from "@/components/layout/NightScreen";
import { Button } from "@/components/ui/Button";
import { useQueryParam } from "@/hooks/useQueryParam";
import { useRamadanRound } from "@/hooks/useQuizRound";
import { useRamadanQuiz } from "@/hooks/useRamadanQuiz";
import { useVisit } from "@/hooks/useVisit";
import { isRamadanDay } from "@/lib/ramadanQuiz";
import { Quiz } from "./Quiz";

function OpenRound({ day }) {
  return <Quiz round={useRamadanRound(day)} />;
}

// The address says which day: /quiz/ramadan/play?day=12
export function RamadanRound() {
  const day = Number(useQueryParam("day"));
  const visit = useVisit();
  const { season, days } = useRamadanQuiz();

  if (!season) return <NightScreen />;
  if (isRamadanDay(day) && days[day - 1].isOpen) {
    return <OpenRound key={`${day}-${visit}`} day={day} />;
  }
  return (
    <NightScreen className="items-center justify-center gap-6 text-center">
      <p role="status">
        {isRamadanDay(day) ? `Day ${day} isn't open yet.` : "We couldn't find that day."}
      </p>
      <Button fullWidth href="/quiz/ramadan">
        See all the days
      </Button>
    </NightScreen>
  );
}
