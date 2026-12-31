import { getReadyQuestions } from "@/lib/questions";
import { DEFAULT_DAYS } from "@/lib/ramadanDays";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

// GET /api/admin/questions
// Every question with its answer, for admins only.
export async function GET() {
  if (!isSupabaseConfigured) return Response.json({ error: "Not set up." }, { status: 503 });
  const { data: isAdmin } = await (await createClient()).rpc("is_admin");
  if (isAdmin !== true) return Response.json({ error: "Admins only." }, { status: 403 });

  const questions = getReadyQuestions().map(
    ({ id, category, topic, question, options, correctOption, justification, source, level }) => ({
      id,
      category,
      topic,
      question,
      options,
      answer: options[correctOption],
      explanation: justification,
      source,
      level,
    }),
  );
  return Response.json({ questions, defaultDays: DEFAULT_DAYS });
}
