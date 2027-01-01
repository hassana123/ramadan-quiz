"use client";

import { useState } from "react";
import { NightScreen } from "@/components/layout/NightScreen";
import { TopBar } from "@/components/layout/TopBar";
import { Icon } from "@/components/ui/Icon";
import { useTasbih } from "@/hooks/useTasbih";
import { cn } from "@/lib/cn";
import { AFTER_PRAYER, hasArabic } from "@/lib/tasbih";
import { BeadRing } from "./BeadRing";
import { DhikrPicker } from "./DhikrPicker";
import { TargetSheet } from "./TargetSheet";

function Control({ icon, children, isOff = false, ...props }) {
  return (
    <button
      type="button"
      className={cn(
        "flex w-25 flex-col items-center gap-2 rounded-2xl text-sm focus-visible:outline-3 focus-visible:outline-star",
        isOff && "opacity-60",
      )}
      {...props}
    >
      <span className="grid size-14 place-items-center rounded-full border border-white/40">
        <Icon name={icon} />
      </span>
      {children}
    </button>
  );
}

// The three phrases said after prayer, side by side.
function PhraseTabs({ phrases, current, onChoose }) {
  return (
    <div className="flex gap-2.5">
      {phrases.map(({ id, name, target, isDone }, index) => (
        <button
          key={id}
          type="button"
          aria-pressed={id === current}
          onClick={() => onChoose(index)}
          className={cn(
            "min-h-15 flex-1 rounded-2xl text-[clamp(0.75rem,3.3vw,0.875rem)] leading-5 font-medium inset-ring focus-visible:outline-3 focus-visible:outline-star",
            id === current ? "bg-white/18 inset-ring-2 inset-ring-star" : "bg-white/8 inset-ring-white/25",
          )}
        >
          {name}
          <span className="block text-[0.8125rem] font-normal text-mint">
            {isDone ? "Done" : `${target} times`}
          </span>
        </button>
      ))}
    </div>
  );
}

function getSize(text) {
  if (text.length > 90) return "text-2xl";
  return text.length > 45 ? "text-[1.75rem]" : "text-[2.5rem]";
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
          "leading-[1.7] wrap-anywhere",
          hasArabic(main) ? `font-arabic ${getSize(main)}` : "font-heading text-2xl",
        )}
      >
        {main}
      </p>
      {arabic && <p className="mt-1 font-heading text-[0.95rem]">{name}</p>}
      {meaning && <p className="mt-1 text-sm leading-5.5 text-mint">{meaning}</p>}
    </div>
  );
}

export function Tasbih() {
  const tasbih = useTasbih();
  const [openSheet, setOpenSheet] = useState(null); // "dhikr" or "target"
  const { phrase, phrases, counted } = tasbih;
  const isSet = phrases.length > 1;
  const close = () => setOpenSheet(null);

  return (
    <NightScreen className="gap-5 pt-6 short:gap-3 short:pt-4">
      <TopBar title="Tasbih" />

      <button
        type="button"
        onClick={() => setOpenSheet("dhikr")}
        className="flex min-h-14 items-center gap-3 rounded-[20px] border border-white/25 bg-white/12 px-4.5 text-left focus-visible:outline-3 focus-visible:outline-star"
      >
        <Icon name="beads" className="size-6 shrink-0" />
        <span className="min-w-0 flex-1 truncate font-medium" dir="auto">
          {isSet ? AFTER_PRAYER.name : phrase.name}
        </span>
        <span className="flex items-center gap-1 text-sm text-mint">
          Change <Icon name="down" className="size-4" />
        </span>
      </button>

      {isSet && <PhraseTabs phrases={phrases} current={phrase.id} onChoose={tasbih.goTo} />}
      <PhraseText phrase={phrase} />

      <div className="relative mx-auto aspect-square w-[min(20rem,82vw)] short:w-60">
        <BeadRing count={Math.min(counted, phrase.target)} target={phrase.target} />
        <button
          type="button"
          onClick={tasbih.count}
          aria-label={`Count ${phrase.name}, ${counted} of ${phrase.target} so far`}
          className="absolute inset-[14.4%] flex touch-manipulation flex-col items-center justify-center rounded-full bg-white text-night shadow-[0_8px_0_var(--color-mist)] transition select-none focus-visible:outline-4 focus-visible:outline-star active:translate-y-1"
        >
          <span
            className={cn(
              "font-heading leading-none font-bold tabular-nums",
              counted > 999 ? "text-[clamp(2.25rem,13vw,3.25rem)]" : "text-[clamp(3rem,18vw,4.5rem)]",
            )}
          >
            {counted}
          </span>
          <span className="mt-1 text-[0.95rem] text-ink/75">of {phrase.target}</span>
          <span className="mt-2 text-[0.8125rem] font-bold tracking-wide text-leaf-dark uppercase">
            {counted >= phrase.target ? "Done. Tap to repeat" : "Tap to count"}
          </span>
        </button>
      </div>

      {!isSet && (
        <button
          type="button"
          onClick={() => setOpenSheet("target")}
          className="mx-auto flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-medium underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-star"
        >
          <Icon name="pencil" className="size-4.5" /> Change the number
        </button>
      )}

      <div className="mt-2 flex justify-center gap-5">
        <Control icon="undo" onClick={tasbih.undo}>
          Undo
        </Control>
        {tasbih.canVibrate && (
          <Control
            icon="vibrate"
            aria-pressed={tasbih.vibrates}
            isOff={!tasbih.vibrates}
            onClick={tasbih.toggleVibrate}
          >
            Vibrate {tasbih.vibrates ? "on" : "off"}
          </Control>
        )}
        <Control icon="restart" onClick={tasbih.restart}>
          Start again
        </Control>
      </div>

      <p className="mt-auto flex justify-between rounded-[20px] border border-white/18 bg-white/12 px-4.5 py-4 text-sm">
        <span>All dhikr counted today</span>
        <span className="font-medium tabular-nums">{tasbih.total}</span>
      </p>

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
