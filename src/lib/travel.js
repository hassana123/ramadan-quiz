import { getDistance } from "./prayerTimes";

// Prayer times belong to a place, so someone who travels needs to choose a new one.
const FAR_KM = 100; // nearer than this the times differ by a few minutes at most

// How far a time zone is ahead of UTC at this moment, in minutes.
function getZoneMinutes(now, timeZone) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
  }).formatToParts(now);
  const read = (type) => Number(parts.find((part) => part.type === type).value);
  const there = Date.UTC(read("year"), read("month") - 1, read("day"), read("hour"), read("minute"));
  return there / 60_000 - Math.floor(now / 60_000); // both in whole minutes
}

const isNear = (first, second) => Boolean(first && second) && getDistance(first, second) <= FAR_KM;

// Where the phone is now, as far as we know: { phoneZone: 60, here: { lat, lng } or null }
export const getWhereabouts = (now, here) => ({ phoneZone: -new Date(now).getTimezoneOffset(), here });

// Whether someone has left their place. kept: what getKept gave when they chose to keep it.
export function hasTravelled(now, place, { phoneZone, here }, kept) {
  const hasOtherClock = getZoneMinutes(now, place.zone) !== phoneZone;
  const isFar = Boolean(here) && !isNear(here, place);
  if (!hasOtherClock && !isFar) return false;

  const isSamePlace = kept?.lat === place.lat && kept?.lng === place.lng;
  return !(isSamePlace && kept.phoneZone === phoneZone && (!isFar || isNear(here, kept.here)));
}

// Remembers that someone wants this place although they are somewhere else.
export const getKept = (place, whereabouts) => ({ lat: place.lat, lng: place.lng, ...whereabouts });
