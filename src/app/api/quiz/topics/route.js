import { getQuizTopics } from "@/lib/dailyQuiz";
import { getLatestDate } from "@/lib/dates";
import { getHijriDate } from "@/lib/hijri";
import { getRamadanDays } from "@/lib/ramadanDays";

// GET /api/quiz/topics
// What someone can choose to be quizzed on: [{ title, topics: [{ id, name, count }] }]
export async function GET(request) {
  request.headers.get("accept"); // answer every request afresh, because an admin can change the days
  const { year } = getHijriDate(getLatestDate());
  return Response.json({ groups: getQuizTopics(await getRamadanDays(year)) });
}
