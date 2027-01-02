"use client";

import { useEffect, useState } from "react";
import { STORAGE_KEYS } from "@/lib/storageKeys";
import { getKept, getWhereabouts, hasTravelled } from "@/lib/travel";
import { useLocalStorage } from "./useLocalStorage";

const TEN_MINUTES = 600_000;

// Only for people who already let Hallaly see where they are, so the phone never asks out of
// the blue. The answer stays on the phone.
async function findQuietly() {
  const answer = await navigator.permissions?.query({ name: "geolocation" });
  if (answer?.state !== "granted") return null;
  const { coords } = await new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 15_000, maximumAge: TEN_MINUTES });
  });
  return { lat: coords.latitude, lng: coords.longitude };
}

// Notices when someone isn't in their prayer place any more: by the phone's clock, and by where
// it is when that is allowed. prayers: from usePrayerTimes
export function useTravel({ now, place }) {
  const [kept, setKept] = useLocalStorage(STORAGE_KEYS.keptPlace, null);
  const [here, setHere] = useState(null);

  useEffect(() => {
    let isOpen = true;
    findQuietly().then(
      (found) => isOpen && setHere(found),
      () => {}, // not every browser can say
    );
    return () => {
      isOpen = false;
    };
  }, [place]);

  const isReady = now !== null && place;
  const whereabouts = isReady && getWhereabouts(now, here);
  return {
    isAway: Boolean(isReady) && hasTravelled(now, place, whereabouts, kept),
    keepPlace: () => setKept(getKept(place, whereabouts)),
  };
}
