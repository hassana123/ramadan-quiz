import "server-only"; // keeps the answers out of the code sent to the browser
import questions from "../../Hallaly-questions.json";

export function getAllQuestions() {
  return questions;
}

// Questions still waiting in the spreadsheet's "Review list" tab are left out.
export function getReadyQuestions() {
  return questions.filter((question) => !question.needsReview);
}
