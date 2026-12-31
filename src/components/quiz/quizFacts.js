import { POINTS_PER_ANSWER, SECONDS_PER_QUESTION } from "@/lib/quizRules";

// The three boxes under the title, before a quiz is played.
export const getQuizFacts = (questions) => [
  { icon: "quiz", value: questions, label: "Questions" },
  { icon: "clock", value: `${SECONDS_PER_QUESTION} sec`, label: "For each one" },
  { icon: "trophy", value: `+${POINTS_PER_ANSWER}`, label: "Per right answer" },
];

// And after it.
export const getResultFacts = ({ correct, total, points }) => [
  { icon: "check", value: correct, label: "Correct" },
  { icon: "cross", value: total - correct, label: "Incorrect" },
  { icon: "trophy", value: points, label: "Points" },
];
