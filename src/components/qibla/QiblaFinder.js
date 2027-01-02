"use client";

import { useEffect } from "react";
import { SkyScreen } from "@/components/layout/SkyScreen";
import { TopBar } from "@/components/layout/TopBar";
import { Button } from "@/components/ui/Button";
import { TravelNotice } from "@/components/prayers/TravelNotice";
import { useCompass } from "@/hooks/useCompass";
import { usePrayerTimes } from "@/hooks/usePrayerTimes";
import { getQibla } from "@/lib/prayerTimes";
import { QiblaDial } from "./QiblaDial";

const PREVIOUS = "/prayers";
const CLOSE_ENOUGH = 6; // degrees

// How far to turn: below 0 is to the left.
const getTurn = (qibla, heading) => ((((qibla - heading) % 360) + 540) % 360) - 180;

function getMessage({ status, turn, isFacing, qibla }) {
  if (status === "on") {
    if (isFacing) return "You're facing the Qibla";
    return `Turn ${turn < 0 ? "left" : "right"} ${Math.round(Math.abs(turn))}°`;
  }
  return `${Math.round(qibla.degrees)}° from north`;
}

const NOTES = {
  off: "Lay your phone flat and turn on the compass.",
  waiting: "Looking for the compass...",
  on: "Keep the phone flat and away from metal. If it looks wrong, move it in a figure of 8.",
  none: "This device has no compass. Face north, then turn clockwise to this number.",
  blocked: "The compass is turned off for Hallaly. Face north, then turn clockwise to this number.",
};

function Finder({ place }) {
  const { status, heading, start } = useCompass();
  const qibla = getQibla(place);
  const isOn = status === "on";
  const turn = getTurn(qibla.degrees, isOn ? heading : 0);
  const isFacing = isOn && Math.abs(turn) <= CLOSE_ENOUGH;

  useEffect(() => {
    if (isFacing) navigator.vibrate?.(60);
  }, [isFacing]);

  return (
    <div className="flex flex-1 flex-col items-center text-center">
      <p className="mt-4 text-sm text-mint">
        From {place.name}, Makkah is {qibla.distance.toLocaleString("en")} km to the {qibla.side}
      </p>
      <h2 role="status" className="mt-1 mb-4 font-heading text-[clamp(1.5rem,7.5vw,2rem)] leading-tight font-medium">
        {getMessage({ status, turn, isFacing, qibla })}
      </h2>
      <QiblaDial qibla={qibla.degrees} heading={isOn ? heading : 0} isFacing={isFacing} />
      <p className="mt-4 max-w-80 text-sm leading-5.5 text-balance">{NOTES[status]}</p>
      {status === "off" && (
        <Button variant="gold" className="mt-4 min-h-13 rounded-full! px-8" onClick={start}>
          Turn on compass
        </Button>
      )}
    </div>
  );
}

export function QiblaFinder() {
  const prayers = usePrayerTimes();
  const { place, moment, isReady } = prayers;
  return (
    <SkyScreen sky={moment?.sky}>
      <TopBar title="Qibla" href={PREVIOUS} />
      {place && isReady && <TravelNotice prayers={prayers} />}
      {place && isReady && <Finder place={place} />}
      {isReady && !place && (
        <div className="my-auto pb-24 text-center">
          <p className="mb-6 leading-6.5">Tell Hallaly where you are first.</p>
          <Button variant="gold" href={PREVIOUS}>
            Set my place
          </Button>
        </div>
      )}
    </SkyScreen>
  );
}
