"use client";

import { useState } from "react";
import { NightScreen } from "@/components/layout/NightScreen";
import { TopBar } from "@/components/layout/TopBar";
import { Icon } from "@/components/ui/Icon";
import { useTasbih } from "@/hooks/useTasbih";
import { cn } from "@/lib/cn";
import { AFTER_PRAYER, hasArabic } from "@/lib/tasbih";
import { BeadStage } from "./BeadStage";
import { DhikrPicker } from "./DhikrPicker";
import { TargetSheet } from "./TargetSheet";

function Control({ icon, children, isOff = false, ...props }) {
  return (
    <button
      type="button"
      className={cn(
        "flex min-w-0 flex-1 flex-col items-center gap-1.5 rounded-2xl text-xs focus-visible:outline-3 focus-visible:outline-star",
        isOff && "opacity-55",
      )}
      {...props}
    >
      <span className="relative grid size-12 place-items-center rounded-full border border-white/25 bg-white/10 shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_4px_10px_rgb(0_0_0/0.25)]">
        <Icon name={icon} className="size-5.5" />
        {isOff && <span className="absolute h-px w-7 transform-[rotate(-45deg)] bg-white" />}
      </span>
      {children}
    </button>
  );
}

// The three phrases said after prayer, side by side. Each one fills up as it is said.
function PhraseTabs({ phrases, current, onChoose }) {
  return (
    <div className="flex gap-2">
      {phrases.map(({ id, name, target, counted, isDone }, index) => (
        <button
          key={id}
          type="button"
          aria-pressed={id === current}
          onClick={() => onChoose(index)}
          className={cn(
            "relative min-h-13 min-w-0 flex-1 overflow-hidden rounded-2xl pb-1 text-[clamp(0.7rem,3.2vw,0.875rem)] leading-4.5 font-medium inset-ring focus-visible:outline-3 focus-visible:outline-star",
            id === current ? "bg-white/18 inset-ring-2 inset-ring-star" : "bg-white/8 inset-ring-white/20",
          )}
        >
          {name}
          <span className="block text-xs font-normal text-mint">
            {isDone ? "Done" : `${counted} of ${target}`}
          </span>
          <span
            aria-hidden="true"
            className="absolute bottom-0 left-0 h-1 bg-star transition-all"
            style={{ width: `${Math.min(1, counted / target) * 100}%` }}
          />
        </button>
      ))}
    </div>
  );
}

function getSize(text) {
  if (text.length > 90) return "text-xl";
  return text.length > 45 ? "text-2xl" : "text-[2.5rem] short:text-[2rem]";
}

function PhraseText({ phrase }) {
  const { name, arabic, meaning } = phrase;
  const main = arabic ?? name; // someone's own dhikr has only a name
  return (
    <div className="text-center">
      <p
        lang={hasArabic(main) ? "ar" : undefined}
        dir="auto"
        className={cn(
          "leading-[1.6] wrap-anywhere",
          hasArabic(main) ? `font-arabic ${getSize(main)}` : "font-heading text-2xl",
        )}
      >
        {main}
      </p>
      {arabic && (
        <p className="text-sm leading-5.5">
          <span className="font-heading font-medium">{name}</span>
          {meaning && <span className="text-mint"> · {meaning}</span>}
        </p>
      )}
    </div>
  );
}

// A faint pool of light and tile pattern behind the beads.
function StageLight() {
  return (
    <>
      <div className="absolute inset-0 bg-star-tiles [mask-image:radial-gradient(closest-side_at_50%_60%,black,transparent)]" />
      <div className="absolute inset-x-0 top-[38%] h-[45%] bg-[radial-gradient(closest-side,rgb(143_220_116/0.2),transparent)]" />
    </>
  );
}

export function Tasbih() {
  const tasbih = useTasbih();
  const [openSheet, setOpenSheet] = useState(null); // "dhikr" or "target"
  const { phrase, phrases, counted } = tasbih;
  const isSet = phrases.length > 1;
  const close = () => setOpenSheet(null);

  return (
    <NightScreen className="gap-4 pt-6 pb-5 short:gap-2.5 short:pt-4 short:pb-3" art={<StageLight />}>
      <TopBar title="Tasbih">
        <p className="flex min-h-9 items-center gap-1.5 rounded-full bg-white/12 px-3 text-sm tabular-nums">
          <Icon name="beads" className="size-4.5 text-star" />
          {tasbih.total}
          <span className="sr-only"> counted today</span>
          <span aria-hidden="true" className="text-xs text-mint max-[22rem]:hidden">
            today
          </span>
        </p>
      </TopBar>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setOpenSheet("dhikr")}
          className="flex min-h-12 min-w-0 flex-1 items-center gap-3 rounded-full border border-white/20 bg-white/10 px-4.5 text-left focus-visible:outline-3 focus-visible:outline-star"
        >
          <span className="min-w-0 flex-1 truncate font-medium" dir="auto">
            {isSet ? AFTER_PRAYER.name : phrase.name}
          </span>
          <span className="flex items-center gap-1 text-sm text-mint">
            Change <Icon name="down" className="size-4" />
          </span>
        </button>
        {!isSet && (
          <button
            type="button"
            aria-label="Change the number"
            onClick={() => setOpenSheet("target")}
            className="flex min-h-12 items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 text-sm font-medium focus-visible:outline-3 focus-visible:outline-star"
          >
            {phrase.target}× <Icon name="pencil" className="size-4" />
          </button>
        )}
      </div>

      {isSet && <PhraseTabs phrases={phrases} current={phrase.id} onChoose={tasbih.goTo} />}
      <PhraseText phrase={phrase} />
      <BeadStage phrase={phrase} count={counted} onCount={tasbih.count} onUndo={tasbih.undo} />
      <p className="text-center text-xs text-mint short:hidden">Tap, or slide a bead to the left</p>

      <div className="flex justify-center gap-2">
        <Control icon="undo" onClick={tasbih.undo}>
          Undo
        </Control>
        <Control icon="sound" aria-pressed={tasbih.sounds} isOff={!tasbih.sounds} onClick={tasbih.toggleSound}>
          Sound
        </Control>
        {tasbih.canVibrate && (
          <Control
            icon="vibrate"
            aria-pressed={tasbih.vibrates}
            isOff={!tasbih.vibrates}
            onClick={tasbih.toggleVibrate}
          >
            Vibrate
          </Control>
        )}
        <Control icon="restart" onClick={tasbih.restart}>
          Start again
        </Control>
      </div>

      <DhikrPicker
        isOpen={openSheet === "dhikr"}
        onClose={close}
        chosen={tasbih.chosen}
        own={tasbih.own}
        onChoose={tasbih.choose}
        onAdd={tasbih.addOwn}
        onRemove={tasbih.removeOwn}
      />
      <TargetSheet
        isOpen={openSheet === "target"}
        onClose={close}
        target={phrase.target}
        onSave={tasbih.setTarget}
      />
    </NightScreen>
  );
}
