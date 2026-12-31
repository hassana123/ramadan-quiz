import "server-only";
import { createClient } from "@supabase/supabase-js";
import ramadanQuestions from "@/data/ramadan-questions.json";
import { RAMADAN_DAYS } from "./ramadanQuiz";
import { isSupabaseConfigured, supabaseKey, supabaseUrl } from "./supabase/env";

// The app's own choice for each day, used until an admin saves another one.
export const DEFAULT_DAYS = RAMADAN_DAYS.map((title, index) => ({
  day: index + 1,
  title,
  questionIds: ramadanQuestions[index],
}));

// What admins saved for a Hijri year. [] when nothing is saved or Supabase can't be reached,
// so the quiz always works.
async function getSavedDays(year) {
  if (!isSupabaseConfigured) return [];
  const supabase = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });
  const { data, error } = await supabase
    .from("ramadan_quiz_days")
    .select("day, title, question_ids")
    .eq("year", year);
  if (error) {
    console.error("Couldn't read the saved Ramadan days:", error.message);
    return [];
  }
  return data.map(({ question_ids, ...day }) => ({ ...day, questionIds: question_ids }));
}

// All 30 days for a Hijri year: [{ day, title, questionIds }]
export async function getRamadanDays(year) {
  const saved = await getSavedDays(year);
  return DEFAULT_DAYS.map((day) => saved.find((other) => other.day === day.day) ?? day);
}
