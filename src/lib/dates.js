// Days are written as "2027-02-08", in the person's own time zone.
const DAY_MS = 24 * 60 * 60 * 1000;

export function toDateKey(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

// Today in the time zone that is furthest ahead, 14 hours in front of UTC.
// The server uses it, so nobody is told their new day hasn't started.
export function getLatestDate() {
  return new Date(Date.now() + 14 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

// "8 Feb"
export function formatShortDate(dateKey) {
  return new Date(dateKey).toLocaleDateString("en-GB", {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
  });
}

// A whole number that goes up by one each day.
export function toDayNumber(dateKey) {
  return Math.round(Date.parse(dateKey) / DAY_MS);
}

export function addDays(dateKey, days) {
  return new Date((toDayNumber(dateKey) + days) * DAY_MS).toISOString().slice(0, 10);
}
