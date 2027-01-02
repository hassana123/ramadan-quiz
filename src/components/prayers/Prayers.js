"use client";

import Link from "next/link";
import { useState } from "react";
import { SkyScreen } from "@/components/layout/SkyScreen";
import { TopBar } from "@/components/layout/TopBar";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Icon } from "@/components/ui/Icon";
import { SheetTitle } from "@/components/ui/SheetTitle";
import { usePrayerTimes } from "@/hooks/usePrayerTimes";
import { formatLeft } from "@/lib/prayerTimes";
import { formatHijriDay } from "@/lib/ramadan";
import { FastCard } from "./FastCard";
import { PlacePicker } from "./PlacePicker";
import { PrayerList } from "./PrayerList";
import { PrayerSettings } from "./PrayerSettings";
import { SunArc } from "./SunArc";
import { TravelNotice } from "./TravelNotice";

const FAR_NORTH = 62; // degrees from the equator, where the sun may not rise or set

const pill =
  "flex min-h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-full border border-white/25 bg-hill-dark/45 px-4 text-sm font-medium focus-visible:outline-3 focus-visible:outline-star";

function Times({ now, moment, place, onChangePlace }) {
  const { times, next, current, fast } = moment;
  return (
    <>
      <button
        type="button"
        onClick={onChangePlace}
        className="mx-auto mt-3 flex min-h-11 max-w-full items-center gap-1.5 rounded-full px-3 text-sm focus-visible:outline-3 focus-visible:outline-star"
      >
        <Icon name="place" className="size-4.5 shrink-0 text-star" />
        <span className="truncate">{place.name}</span>
        <span className="shrink-0 text-mint">· {formatHijriDay(moment.today)}</span>
        <Icon name="down" className="size-4 shrink-0" />
      </button>
      <div className="mt-1 text-center">
        <p className="text-mint">{current ? `It's time for ${current.name}. ${next.name} in` : `${next.name} in`}</p>
        <p role="timer" className="font-heading text-[clamp(2.25rem,12vw,3.25rem)] leading-tight font-medium tabular-nums">
          {formatLeft(next.left)}
        </p>
      </div>
      <div className="mx-auto mt-2 w-full max-w-md">
        <SunArc now={now} times={times} next={next} />
      </div>
      <div className="mt-3 space-y-3">
        {fast && <FastCard fast={fast} place={place} />}
        <PrayerList times={times} next={next} now={now} place={place} />
        {Math.abs(place.lat) > FAR_NORTH && (
          <p className="rounded-2xl bg-hill-dark/70 px-4 py-3 text-sm leading-5.5">
            The sun hardly rises or sets here for part of the year, so follow the times of your local mosque.
          </p>
        )}
      </div>
    </>
  );
}

function Welcome({ onStart }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center pb-24 text-center">
      <Icon name="place" className="size-14 text-star" />
      <h2 className="mt-5 font-heading text-[1.75rem] leading-tight font-medium text-balance">Never miss a prayer</h2>
      <p className="mt-3 max-w-80 leading-6.5 text-balance text-mint">
        Tell Hallaly where you are to see today&apos;s prayer times and the way to the Qibla.
      </p>
      <Button variant="gold" className="mt-7 min-h-14 rounded-full! px-9 text-base" onClick={onStart}>
        Set my place
      </Button>
    </div>
  );
}

export function Prayers() {
  const prayers = usePrayerTimes();
  const { now, isReady, place, settings, moment } = prayers;
  const [openSheet, setOpenSheet] = useState(null); // "place" or "settings"
  const close = () => setOpenSheet(null);

  return (
    <SkyScreen sky={moment?.sky}>
      <TopBar title="Prayer times" />
      {moment && (
        <>
          <TravelNotice prayers={prayers} onChoosePlace={() => setOpenSheet("place")} />
          <Times now={now} moment={moment} place={place} onChangePlace={() => setOpenSheet("place")} />
          <div className="mt-4 flex gap-3">
            <Link href="/qibla" className={pill}>
              <Icon name="compass" className="size-5 text-star" /> Qibla
            </Link>
            <button type="button" className={pill} onClick={() => setOpenSheet("settings")}>
              <Icon name="settings" className="size-5 text-star" /> Adjust times
            </button>
          </div>
          <PrayerSettings
            isOpen={openSheet === "settings"}
            onClose={close}
            settings={settings}
            onChange={prayers.change}
            times={moment.times}
            place={place}
          />
        </>
      )}
      {isReady && !place && <Welcome onStart={() => setOpenSheet("place")} />}
      <Dialog isOpen={openSheet === "place"} onClose={close} label="Where are you?" place="sheet">
        <div className="space-y-5 px-4 pt-5 pb-8">
          <SheetTitle onClose={close}>Where are you?</SheetTitle>
          <PlacePicker prayers={prayers} onDone={close} />
        </div>
      </Dialog>
    </SkyScreen>
  );
}
