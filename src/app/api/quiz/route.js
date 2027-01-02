import { findQuestion, getShuffledQuestions } from "@/lib/dailyQuiz";
import { getLatestDate } from "@/lib/dates";
import { getHijriDate } from "@/lib/hijri";
import { getRamadanDays } from "@/lib/ramadanDays";
import { loadMoonDates } from "@/lib/serverMoonDates";
import { getRamadanSeason, isRamadanDay } from "@/lib/ramadanQuiz";

const refuse = (error, status) => Response.json({ error }, { status });

// The answers are left out.
const send = (questions) =>
  Response.json({
    questions: questions.map(({ id, question, options }) => ({ id, question, options })),
  });

// GET /api/quiz?shuffled for the everyday quiz, with &topic=subject:Hadith for one topic.
// /api/quiz?ramadan=12 for a Ramadan day.
export async function GET(request) {
  const { searchParams } = request.nextUrl;
  await loadMoonDates();
  const latest = getLatestDate();
  const { year } = getHijriDate(latest);

  if (searchParams.has("shuffled")) {
    const questions = getShuffledQuestions(await getRamadanDays(year), searchParams.get("topic"));
    return questions ? send(questions) : refuse("We don't have that topic.", 404);
  }

  const day = Number(searchParams.get("ramadan"));
  if (!isRamadanDay(day)) return refuse("Use a day from 1 to 30.", 400);
  if (day > getRamadanSeason(latest).openDays) return refuse("That day isn't open yet.", 403);
  const { questionIds } = (await getRamadanDays(year))[day - 1];
  return send(questionIds.map(findQuestion).filter(Boolean));
}
