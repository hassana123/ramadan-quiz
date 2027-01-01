import { EntryGate } from "@/components/layout/EntryGate";
import { DailyRound } from "@/components/quiz/DailyRound";

export const metadata = { title: "Quiz" };

export default function QuizPage() {
  return (
    <EntryGate>
      <DailyRound />
    </EntryGate>
  );
}
