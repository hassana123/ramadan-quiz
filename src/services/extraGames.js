import { createClient } from "@/lib/supabase/client";

// Everyday quizzes after the first one each day, for someone with an account.
// Gives the right answers in all of that day's extra games.
export async function saveExtraGame(id, { day, answers }) {
  const { data, error } = await createClient().rpc("save_extra_game", {
    game: id,
    played_on: day,
    questions: answers.map(({ questionId }) => questionId),
    choices: answers.map(({ choice }) => choice),
  });
  if (error) throw error;
  return data;
}

// { "2027-01-08": right answers }
export async function fetchExtraGames() {
  const { data, error } = await createClient().rpc("my_extra_games");
  if (error) throw error;
  return data;
}
