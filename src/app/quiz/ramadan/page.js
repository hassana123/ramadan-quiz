import { EntryGate } from "@/components/layout/EntryGate";
import { RamadanQuiz } from "@/components/quiz/RamadanQuiz";

export const metadata = { title: "Ramadan quiz" };

export default function RamadanQuizPage() {
  return (
    <EntryGate>
      <RamadanQuiz />
    </EntryGate>
  );
}
