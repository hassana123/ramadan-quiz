import { addDays } from "./dates";

// Days in a row, ending today, or yesterday when today isn't finished yet.
export function getStreak(completedDays, today) {
  const done = new Set(completedDays);
  let day = done.has(today) ? today : addDays(today, -1);
  let streak = 0;
  while (done.has(day)) {
    streak += 1;
    day = addDays(day, -1);
  }
  return streak;
}
