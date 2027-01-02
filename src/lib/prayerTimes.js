import {
  CalculationMethod,
  Coordinates,
  HighLatitudeRule,
  Madhab,
  PolarCircleResolution,
  PrayerTimes,
  Qibla,
} from "adhan";
import { addDays } from "./dates";
import { getHijriDate, RAMADAN } from "./hijri";

// Works out prayer times on the phone, from the position of the sun. Nothing is sent anywhere.
// place: { name, country: "NG", lat, lng, zone: "Africa/Lagos" }

export const TIMES = [
  { id: "fajr", name: "Fajr", isPrayer: true },
  { id: "sunrise", name: "Sunrise", isPrayer: false },
  { id: "dhuhr", name: "Dhuhr", isPrayer: true },
  { id: "asr", name: "Asr", isPrayer: true },
  { id: "maghrib", name: "Maghrib", isPrayer: true },
  { id: "isha", name: "Isha", isPrayer: true },
];

// Mosques and countries use different angles of the sun for Fajr and Isha.
export const METHODS = [
  { value: "MuslimWorldLeague", text: "Muslim World League" },
  { value: "Egyptian", text: "Egyptian Survey Authority" },
  { value: "Karachi", text: "University of Karachi" },
  { value: "UmmAlQura", text: "Umm al-Qura, Makkah" },
  { value: "NorthAmerica", text: "ISNA, North America" },
  { value: "MoonsightingCommittee", text: "Moonsighting Committee" },
  { value: "Dubai", text: "Dubai" },
  { value: "Kuwait", text: "Kuwait" },
  { value: "Qatar", text: "Qatar" },
  { value: "Singapore", text: "Singapore, Malaysia, Indonesia" },
  { value: "Turkey", text: "Diyanet, Türkiye" },
  { value: "Tehran", text: "Tehran" },
];

export const ASR_TIMES = [
  { value: "shafi", text: "Earlier" },
  { value: "hanafi", text: "Later (Hanafi)" },
];

const COUNTRY_METHODS = {
  EG: "Egyptian", SD: "Egyptian", LY: "Egyptian", SY: "Egyptian", LB: "Egyptian",
  PK: "Karachi", IN: "Karachi", BD: "Karachi", AF: "Karachi",
  SA: "UmmAlQura", YE: "UmmAlQura",
  US: "NorthAmerica", CA: "NorthAmerica",
  GB: "MoonsightingCommittee",
  AE: "Dubai", KW: "Kuwait", QA: "Qatar", TR: "Turkey", IR: "Tehran",
  SG: "Singapore", MY: "Singapore", ID: "Singapore", BN: "Singapore",
};
const HANAFI_COUNTRIES = ["PK", "IN", "BD", "AF"];

// method and asr stay null until someone chooses, so they follow the country.
export const DEFAULT_PRAYER_SETTINGS = { method: null, asr: null, adjust: {} };
export const MOST_MINUTES = 30;

export function readPrayerSettings({ method, asr, adjust }, place) {
  return {
    method: method ?? COUNTRY_METHODS[place?.country] ?? "MuslimWorldLeague",
    asr: asr ?? (HANAFI_COUNTRIES.includes(place?.country) ? "hanafi" : "shafi"),
    adjust: adjust ?? {},
  };
}

// Today where the place is, which may not be today where the person is.
export function getPlaceDay(now, { zone }) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export const isRamadanDay = (dateKey) => getHijriDate(dateKey).month === RAMADAN;

// The times of one day, in milliseconds: { fajr: 1801000000000, ... }
export function getPrayerDay(dateKey, place, { method, asr, adjust }) {
  const where = new Coordinates(place.lat, place.lng);
  const rules = CalculationMethod[method]();
  rules.madhab = asr === "hanafi" ? Madhab.Hanafi : Madhab.Shafi;
  rules.highLatitudeRule = HighLatitudeRule.recommended(where);
  rules.polarCircleResolution = PolarCircleResolution.AqrabYaum;
  // In Ramadan, Umm al-Qura calls Isha two hours after Maghrib instead of an hour and a half.
  if (method === "UmmAlQura" && isRamadanDay(dateKey)) rules.ishaInterval = 120;
  TIMES.forEach(({ id }) => {
    rules.adjustments[id] = adjust[id] ?? 0;
  });
  const [year, month, day] = dateKey.split("-").map(Number);
  const times = new PrayerTimes(where, new Date(year, month - 1, day), rules);
  return Object.fromEntries(TIMES.map(({ id }) => [id, times[id].getTime()]));
}

// "5:43 am", at the place.
export function formatTime(time, { zone }) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: zone,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })
    .format(time)
    .replace(/^0:/, "12:");
}

// 5025000 becomes "1 h 24 min", and the last minute counts in seconds.
export function formatLeft(ms) {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  if (seconds < 60) return `${seconds} sec`;
  const minutes = Math.ceil(seconds / 60);
  const hours = Math.floor(minutes / 60);
  if (hours === 0) return `${minutes} min`;
  return minutes % 60 === 0 ? `${hours} h` : `${hours} h ${minutes % 60} min`;
}

// What the sky looks like: "night", "dawn", "day" or "dusk".
const HALF_HOUR = 30 * 60_000;
function getSkyAt(now, { fajr, sunrise, asr, maghrib }) {
  if (now < fajr || now >= maghrib + HALF_HOUR) return "night";
  if (now < sunrise + HALF_HOUR) return "dawn";
  return now < asr ? "day" : "dusk";
}

// The fast that is going on, or the next one. null when there is none soon.
function getFast(now, today, todays, tomorrow, tomorrows) {
  if (isRamadanDay(today) && now < todays.maghrib) {
    const isFasting = now >= todays.fajr;
    return {
      isFasting,
      suhoor: todays.fajr,
      iftar: todays.maghrib,
      left: (isFasting ? todays.maghrib : todays.fajr) - now,
      share: isFasting ? (now - todays.fajr) / (todays.maghrib - todays.fajr) : 0,
    };
  }
  if (!isRamadanDay(tomorrow)) return null;
  return {
    isFasting: false,
    isTomorrow: true,
    suhoor: tomorrows.fajr,
    iftar: tomorrows.maghrib,
    left: tomorrows.fajr - now,
    share: 0,
  };
}

// Everything the prayer screens show at this moment.
export function getPrayerMoment(now, place, settings) {
  const today = getPlaceDay(now, place);
  const tomorrow = addDays(today, 1);
  const todays = getPrayerDay(today, place, settings);
  const tomorrows = getPrayerDay(tomorrow, place, settings);
  const prayers = TIMES.filter(({ isPrayer }) => isPrayer);
  const nextToday = prayers.find(({ id }) => todays[id] > now);
  const next = nextToday ?? prayers[0];
  const time = nextToday ? todays[next.id] : tomorrows.fajr;
  return {
    today,
    times: todays,
    next: { ...next, time, left: time - now, isTomorrow: !nextToday },
    // The prayer whose time it is now. Between sunrise and Dhuhr there is none.
    current:
      now >= todays.sunrise && now < todays.dhuhr
        ? null
        : (prayers.filter(({ id }) => todays[id] <= now).at(-1) ?? prayers.at(-1)),
    sky: getSkyAt(now, todays),
    fast: getFast(now, today, todays, tomorrow, tomorrows),
  };
}

const MAKKAH = { lat: 21.4225241, lng: 39.8261818 };
const toRadians = (degrees) => (degrees * Math.PI) / 180;

export function getDistance(from, to) {
  const lat = toRadians(to.lat - from.lat);
  const lng = toRadians(to.lng - from.lng);
  const a =
    Math.sin(lat / 2) ** 2 +
    Math.cos(toRadians(from.lat)) * Math.cos(toRadians(to.lat)) * Math.sin(lng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(a)); // kilometres
}

const POINTS = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"];

// degrees: clockwise from north.
export function getQibla(place) {
  const degrees = Qibla(new Coordinates(place.lat, place.lng));
  return {
    degrees,
    side: POINTS[Math.round(degrees / 45) % 8],
    distance: Math.round(getDistance(place, MAKKAH)),
  };
}

// The city nearest to where someone is. cities: see services/cities.js
export function getNearestCity(cities, lat, lng) {
  let nearest = null;
  let shortest = Infinity;
  cities.forEach((city) => {
    const distance = getDistance({ lat, lng }, city);
    if (distance < shortest) [nearest, shortest] = [city, distance];
  });
  return nearest;
}

const simplify = (text) =>
  text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9 ]/g, "").trim();

// Cities whose name starts with the text come first. The list is sorted by size already.
export function searchCities(cities, text, most = 30) {
  const wanted = simplify(text);
  if (!wanted) return [];
  const starts = [];
  const others = [];
  cities.forEach((city) => {
    const name = simplify(city.name);
    if (name.startsWith(wanted)) starts.push(city);
    else if (simplify(`${city.name} ${city.region} ${city.countryName}`).includes(wanted)) others.push(city);
  });
  return [...starts, ...others].slice(0, most);
}
