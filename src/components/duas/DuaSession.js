"use client";

import { SkyScreen } from "@/components/layout/SkyScreen";
import { TopBar } from "@/components/layout/TopBar";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { ShareSheet } from "@/components/ui/ShareSheet";
import { useDuaGroup } from "@/hooks/useDuaGroup";
import { useShare } from "@/hooks/useShare";
import { useSwipe } from "@/hooks/useSwipe";
import { cn } from "@/lib/cn";
import { getDuaGroup, getDuaShare } from "@/lib/duas";
import { ArchScene } from "./ArchScene";
import { DuaText } from "./DuaText";

const LIST = "/duas";
const skies = { morning: "dawn", evening: "dusk", fasting: "dusk", travel: "day", illness: "day", worry: "night", sleep: "night" };
const side =
  "grid size-13 place-items-center rounded-full border border-white/30 bg-hill-dark/60 focus-visible:outline-3 focus-visible:outline-star";

// The big button. Its ring fills as the dua is said again and again.
function SayButton({ said, times, onSay }) {
  const around = { cx: 50, cy: 50, r: 45, fill: "none", strokeWidth: 6, pathLength: times };
  return (
    <button
      type="button"
      onClick={onSay}
      aria-label={times > 1 ? `Said ${said} of ${times}. Count one more` : "I said it"}
      className="relative grid size-24 place-items-center rounded-full bg-star text-night shadow-[0_6px_0_var(--color-coin-dark)] transition select-none focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-white active:translate-y-1 active:shadow-[0_2px_0_var(--color-coin-dark)]"
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 transform-[rotate(-90deg)]" aria-hidden="true">
        <circle {...around} className="stroke-night/15" />
        {said > 0 && <circle {...around} strokeDasharray={`${said} ${times}`} className="stroke-leaf-dark" />}
      </svg>
      {times > 1 ? (
        <span className="text-center font-heading leading-tight">
          <span className="block text-2xl font-semibold tabular-nums">{said}</span>
          <span className="text-xs">of {times}</span>
        </span>
      ) : (
        <Icon name="check" className="size-9 [stroke-width:2.6]" />
      )}
    </button>
  );
}

function Finished({ group, onAgain }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center pb-16 text-center motion-safe:animate-appear">
      <ArchScene name={group.id} className="w-36" />
      <h2 className="mt-6 font-heading text-[1.75rem] leading-tight font-medium">May Allah answer you</h2>
      <p className="mt-2 text-mint">You&apos;ve reached the end of the {group.title.toLowerCase()} duas.</p>
      <Button variant="gold" href={LIST} className="mt-7 min-h-13 rounded-full! px-9">
        All duas
      </Button>
      <Button variant="link" className="mt-3 text-sm normal-case" onClick={onAgain}>
        Start again
      </Button>
    </div>
  );
}

// One dua at a time. Saying it the right number of times brings the next.
export function DuaSession({ groupId }) {
  const group = getDuaGroup(groupId);
  const session = useDuaGroup(groupId);
  const share = useShare();
  const { duas, place, dua, said } = session;
  const swipe = useSwipe({ onLeft: session.next, onRight: session.back });

  return (
    <SkyScreen sky={skies[groupId]} className="pb-0">
      <TopBar title={group.title} href={LIST}>
        <p className="text-sm tabular-nums">{dua && `${place + 1} of ${duas.length}`}</p>
      </TopBar>
      <ol className="mt-4 flex gap-1.5">
        {duas.map((item, index) => (
          <li key={item.id} className="flex-1">
            <button
              type="button"
              aria-label={item.title}
              aria-current={index === place ? "step" : undefined}
              onClick={() => session.goTo(index)}
              className="flex h-8 w-full items-center rounded-full focus-visible:outline-3 focus-visible:outline-star"
            >
              <span
                className={cn(
                  "w-full rounded-full transition-all",
                  index === place ? "h-2.5 bg-star" : "h-1.5",
                  index !== place && (session.isDone(item) ? "bg-leaf-light" : "bg-white/25"),
                )}
              />
            </button>
          </li>
        ))}
      </ol>
      {dua ? (
        <>
          <div {...swipe} className="flex flex-1 touch-pan-y flex-col justify-center py-5">
            <div
              key={dua.id}
              className="rounded-[28px] border border-white/15 bg-hill-dark/70 px-4 py-6 motion-safe:animate-appear"
            >
              <DuaText dua={dua} />
            </div>
          </div>
          <div className="sticky bottom-0 -mx-4 flex items-center justify-center gap-8 bg-linear-to-t from-hill-dark from-60% to-transparent px-4 pt-8 pb-6">
            <button
              type="button"
              aria-label={session.isSaved ? "Saved. Remove it" : "Save"}
              aria-pressed={session.isSaved}
              onClick={session.toggleSaved}
              className={side}
            >
              <Icon name="bookmark" filled={session.isSaved} className={cn("size-6", session.isSaved && "text-star")} />
            </button>
            <SayButton said={said} times={dua.times} onSay={session.say} />
            <button type="button" aria-label="Share" onClick={() => share.open(getDuaShare(dua))} className={side}>
              <Icon name="share" />
            </button>
          </div>
        </>
      ) : (
        <Finished group={group} onAgain={session.startAgain} />
      )}
      <ShareSheet {...share.sheet} />
    </SkyScreen>
  );
}
