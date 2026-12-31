import { createClient } from "@/lib/supabase/client";

// Adds answers to this player's score. The database marks them, and only first answers count.
// game: { quiz: "normal" or "ramadan", quizDate, playedOn }
// answers: [{ questionId, choice }] with everything answered so far, so a lost one is sent again.
// Returns { answered, correct }.
export async function saveAnswers({ quiz, quizDate, playedOn }, answers) {
  const { data, error } = await createClient().rpc("save_answers", {
    quiz_kind: quiz,
    quiz_day: quizDate,
    today: playedOn,
    questions: answers.map(({ questionId }) => questionId),
    choices: answers.map(({ choice }) => choice),
  });
  if (error) throw error;
  return data[0];
}

// This player's saved scores: [{ quiz, quizDate, playedOn, answered, correct }]
export async function fetchMyScores() {
  const { data, error } = await createClient()
    .from("quiz_scores")
    .select("quiz, quiz_date, played_on, question_ids, correct_count");
  if (error) throw error;
  return data.map((row) => ({
    quiz: row.quiz,
    quizDate: row.quiz_date,
    playedOn: row.played_on,
    answered: row.question_ids.length,
    correct: row.correct_count,
  }));
}
