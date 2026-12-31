import { findQuestion } from "@/lib/dailyQuiz";

// POST /api/quiz/answer with { questionId, choice }
// choice is the option's place, 0 to 3, or null when time ran out.
export async function POST(request) {
  const body = await request.json().catch(() => null);
  const question = findQuestion(body?.questionId);
  const choice = body?.choice;

  if (!question || !(choice === null || [0, 1, 2, 3].includes(choice))) {
    return Response.json({ error: "Unknown question or choice." }, { status: 400 });
  }

  return Response.json({
    isCorrect: choice === question.correctOption,
    correctChoice: question.correctOption,
    explanation: question.justification,
    source: question.source,
  });
}
