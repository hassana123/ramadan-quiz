import { findQuestion } from "@/lib/dailyQuiz";

// GET /api/rooms/question?id=... The answer is left out.
export async function GET(request) {
  const found = findQuestion(request.nextUrl.searchParams.get("id"));
  if (!found) return Response.json({ error: "Unknown question." }, { status: 404 });
  const { id, question, options } = found;
  return Response.json({ id, question, options });
}
