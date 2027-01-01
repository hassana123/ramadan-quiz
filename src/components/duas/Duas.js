"use client";

import Link from "next/link";
import { useState } from "react";
import { SheetScreen } from "@/components/layout/SheetScreen";
import { TopBar } from "@/components/layout/TopBar";
import { Dialog } from "@/components/ui/Dialog";
import { Icon } from "@/components/ui/Icon";
import { SheetTitle } from "@/components/ui/SheetTitle";
import { usePrayerTimes } from "@/hooks/usePrayerTimes";
import { useProgress } from "@/hooks/useProgress";
import { DUA_GROUPS, DUAS_ARE_CHECKED, getDuaGroup, getDuaMoment, getDuasById } from "@/lib/duas";
import { PROGRESS } from "@/lib/progress";
import { ArchScene } from "./ArchScene";
import { DuaText } from "./DuaText";

const ring = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-star";

function NowCard({ group }) {
  return (
    <Link href={`/duas/${group.id}`} className={`flex items-center gap-4 rounded-3xl bg-white/12 p-3 pr-4 text-left ${ring}`}>
      <ArchScene name={group.id} className="w-20 shrink-0" />
      <span className="flex-1">
        <span className="text-sm text-star">For this moment</span>
        <span className="block font-heading text-xl font-medium">{group.title} duas</span>
        <span className="text-sm text-mint">
          {group.duas.length} duas · {group.detail}
        </span>
      </span>
      <Icon name="right" className="size-5" />
    </Link>
  );
}

// The duas as a wall of windows, each one looking out on its own moment.
export function Duas() {
  const { now, moment } = usePrayerTimes();
  const [savedIds] = useProgress(PROGRESS.duas);
  const [isListOpen, setIsListOpen] = useState(false);
  const saved = getDuasById(savedIds);

  return (
    <SheetScreen
      className="pt-9 pb-10"
      art={<div className="absolute inset-0 bg-star-tiles opacity-40" />}
      header={
        <div className="w-full pt-6 pb-7">
          <TopBar title="Duas" />
          <div className="mt-5 min-h-31">
            {now !== null && <NowCard group={getDuaGroup(getDuaMoment(new Date(now).getHours(), moment?.fast))} />}
          </div>
        </div>
      }
    >
      {!DUAS_ARE_CHECKED && (
        <p className="mb-6 rounded-2xl bg-tint-gold px-4 py-3 text-sm leading-5.5">
          Only admins see these for now. Please check every dua before opening them to everyone.
        </p>
      )}
      <ul className="grid grid-cols-2 gap-x-5 gap-y-6">
        {DUA_GROUPS.map(({ id, title, detail }) => (
          <li key={id}>
            <Link href={`/duas/${id}`} className={`block rounded-2xl text-center transition active:scale-98 ${ring}`}>
              <ArchScene name={id} className="w-full drop-shadow-[0_8px_14px_rgb(11_58_27/0.22)]" />
              <span className="mt-2 block font-heading text-lg leading-6 font-medium">{title}</span>
              <span className="text-xs text-muted">{detail}</span>
            </Link>
          </li>
        ))}
        <li>
          <button type="button" onClick={() => setIsListOpen(true)} className={`block w-full rounded-2xl text-center transition active:scale-98 ${ring}`}>
            <ArchScene name="saved" className="w-full drop-shadow-[0_8px_14px_rgb(11_58_27/0.22)]" />
            <span className="mt-2 block font-heading text-lg leading-6 font-medium">Saved</span>
            <span className="text-xs text-muted">{saved.length === 0 ? "Keep the ones you love" : `${saved.length} saved`}</span>
          </button>
        </li>
      </ul>
      <Dialog isOpen={isListOpen} onClose={() => setIsListOpen(false)} label="Saved duas" place="sheet">
        <div className="min-h-72 px-5 pt-6 pb-8">
          <SheetTitle onClose={() => setIsListOpen(false)}>Saved duas</SheetTitle>
          {saved.length === 0 && (
            <p className="mt-3 text-sm leading-6 text-muted">Nothing here yet. Tap Save under a dua you want to come back to.</p>
          )}
          <ul className="mt-2 divide-y divide-line/25">
            {saved.map((dua) => (
              <li key={dua.id} className="py-5">
                <DuaText dua={dua} isSmall />
              </li>
            ))}
          </ul>
        </div>
      </Dialog>
    </SheetScreen>
  );
}
