// The sun's way across the picture on the prayer page. Sizes are in the picture's own units.
export const WIDTH = 360;
export const HEIGHT = 150;
export const HORIZON = 112;
const TOP = 92; // how far above the horizon the sun climbs
const MARGIN = 45 * 60_000; // time shown before Fajr and after Isha

const getX = (time, { fajr, isha }) =>
  ((time - fajr + MARGIN) / (isha - fajr + 2 * MARGIN)) * WIDTH;

// Above the horizon between sunrise and Maghrib, and below it the rest of the time.
const getY = (time, { sunrise, maghrib }) =>
  HORIZON - Math.sin(((time - sunrise) / (maghrib - sunrise)) * Math.PI) * TOP;

export const getSunPoint = (time, times) => ({ x: getX(time, times), y: getY(time, times) });

export function getSunLine(times) {
  const start = times.fajr - MARGIN;
  const end = times.isha + MARGIN;
  return Array.from({ length: 61 }, (_, index) => {
    const { x, y } = getSunPoint(start + ((end - start) * index) / 60, times);
    return `${index ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join("");
}

// The moon crosses while the sun is away. null in the daytime.
const DAY = 24 * 60 * 60_000;
export function getMoonPoint(now, { fajr, isha }) {
  if (now >= fajr && now < isha) return null;
  const set = now >= isha ? isha : isha - DAY;
  const share = (now - set) / (fajr + (now >= isha ? DAY : 0) - set);
  return { x: 40 + share * (WIDTH - 80), y: 72 - Math.sin(share * Math.PI) * 40 };
}
