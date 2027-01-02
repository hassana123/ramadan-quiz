import { getLatestDate } from "@/lib/dates";
import { getHijriDate } from "@/lib/hijri";
import { getRamadanDays } from "@/lib/ramadanDays";
import { loadMoonDates } from "@/lib/serverMoonDates";
import { getRamadanSeason } from "@/lib/ramadanQuiz";

// GET /api/quiz/ramadan-days
// The topics of the days that are open. The others stay a surprise.
export async function GET(request) {
  request.headers.get("accept"); // answer every request afresh, because a new day opens at midnight
  await loadMoonDates();
  const latest = getLatestDate();
  const days = await getRamadanDays(getHijriDate(latest).year);
  const open = days.slice(0, getRamadanSeason(latest).openDays);
  return Response.json({ titles: Object.fromEntries(open.map(({ day, title }) => [day, title])) });
}
