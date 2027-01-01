"use client";

import { useState } from "react";
import { SkyScreen } from "@/components/layout/SkyScreen";
import { TopBar } from "@/components/layout/TopBar";
import { PointsBadge } from "@/components/quiz/PointsBadge";
import { useDeeds } from "@/hooks/useDeeds";
import { usePoints } from "@/hooks/usePoints";
import { DeedCard } from "./DeedCard";
import { DeedLights } from "./DeedLights";
import { DeedPicker } from "./DeedPicker";
import { LanternRow } from "./LanternRow";

// One small good thing a day. Doing it lights that day's lantern.
export function Deeds() {
  const { days, count, streak, place, toggle, choose } = useDeeds();
  const points = usePoints();
  const [picked, setPicked] = useState(null); // the day someone tapped
  const [isPicking, setIsPicking] = useState(false);
  const deed = days.find(({ day }) => day === picked) ?? days.at(-1);

  return (
    <SkyScreen>
      <TopBar title="Daily deeds">
        <PointsBadge points={points.total} />
      </TopBar>
      {deed && (
        <>
          <div className="mt-6">
            <LanternRow days={days} selected={deed.day} onSelect={setPicked} />
          </div>
          <DeedCard
            key={deed.day}
            deed={deed}
            onToggle={toggle}
            onPickAnother={() => setIsPicking(true)}
          />
          <DeedLights count={count} streak={streak} place={place} />
          <DeedPicker
            isOpen={isPicking}
            onClose={() => setIsPicking(false)}
            deed={deed}
            onChoose={(id) => {
              choose(deed.day, id);
              setIsPicking(false);
            }}
          />
        </>
      )}
    </SkyScreen>
  );
}
