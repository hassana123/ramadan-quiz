import { setRamadans } from "./hijri";
import { parseSaved, readText } from "./savedItems";
import { STORAGE_KEYS } from "./storageKeys";

// The columns to ask for. usual_start is from the calendar, and starts_on is where an admin put it.
export const RAMADAN_COLUMNS = "year, starts_on, usual_start, days";

// Only the Ramadans an admin changed, for setRamadans. rows: from the table ramadan_seasons
export const getMovedRamadans = (rows) =>
  Object.fromEntries(
    rows
      .filter(({ starts_on, usual_start, days }) => starts_on !== usual_start || days !== null)
      .map(({ year, starts_on, days }) => [year, { start: starts_on, length: days }]),
  );

let used = null;

// Puts the dates saved on this device to use, and gives them as text, which is different after
// a change. useToday and useClock call it, so every screen with a date draws again.
export function applyMoonDates() {
  const saved = readText(STORAGE_KEYS.moonDates);
  if (saved !== used) {
    used = saved;
    setRamadans(parseSaved(saved, {}));
  }
  return saved;
}
