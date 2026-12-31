"use client";

import { Button } from "@/components/ui/Button";
import { RoundAction } from "@/components/ui/RoundAction";
import { ShareSheet } from "@/components/ui/ShareSheet";
import { useShare } from "@/hooks/useShare";
import { getDeedShare, POINTS_PER_DEED } from "@/lib/deeds";
import { formatHijriDay } from "@/lib/ramadan";
import { Lantern } from "./Lantern";

function DeedIdea({ deed }) {
  return (
    <div className="motion-safe:animate-appear">
      <p className="text-sm font-semibold text-star">
        {deed.isToday ? "Today's light" : formatHijriDay(deed.day)} · {deed.groupName}
      </p>
      <h2 className="mt-3 font-heading text-[clamp(1.75rem,8vw,2.5rem)] leading-tight font-medium text-balance">
        {deed.title}
      </h2>
      <p className="mx-auto mt-3 max-w-96 font-heading leading-7 text-balance">{deed.detail}</p>
      <p className="mx-auto mt-4 max-w-96 text-sm leading-6 text-mint">
        <strong className="font-semibold">Easy start:</strong> {deed.start}
      </p>
    </div>
  );
}

function DeedDone({ deed }) {
  return (
    <div className="flex flex-col items-center">
      <Lantern isLit className="h-32 w-auto motion-safe:animate-pop" />
      <h2 className="mt-5 font-heading text-[clamp(1.6rem,7vw,2.1rem)] leading-tight font-medium text-balance">
        May Allah accept it from you
      </h2>
      <p className="mt-3 max-w-96 leading-6 text-balance text-mint">
        {deed.title}. +{POINTS_PER_DEED} points.
        {deed.isToday && " That's all for today. Come back tomorrow for a new light."}
      </p>
    </div>
  );
}

// The deed of one day. When it's done, its lantern takes its place.
export function DeedCard({ deed, onToggle, onPickAnother }) {
  const share = useShare();

  return (
    <section aria-label="Deed" className="flex flex-1 flex-col text-center">
      <div role="status" className="flex flex-1 flex-col justify-center py-8">
        {deed.isDone ? <DeedDone deed={deed} /> : <DeedIdea key={deed.id} deed={deed} />}
      </div>
      {!deed.isDone && (
        <Button variant="gold" fullWidth className="mx-auto min-h-15 max-w-sm rounded-full! text-base" onClick={() => onToggle(deed)}>
          I did it
        </Button>
      )}
      <div className="mt-6 flex justify-center gap-6">
        {deed.isDone ? (
          <RoundAction icon="undo" onClick={() => onToggle(deed)}>
            Undo
          </RoundAction>
        ) : (
          <RoundAction icon="swap" onClick={onPickAnother}>
            Another idea
          </RoundAction>
        )}
        <RoundAction icon="share" onClick={() => share.open(getDeedShare(deed))}>
          Share
        </RoundAction>
      </div>
      <ShareSheet {...share.sheet} />
    </section>
  );
}
