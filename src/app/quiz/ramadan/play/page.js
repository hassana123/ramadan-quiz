import { EntryGate } from "@/components/layout/EntryGate";
import { RamadanRound } from "@/components/quiz/RamadanRound";

export const metadata = { title: "Ramadan quiz" };

export default function RamadanRoundPage() {
  return (
    <EntryGate>
      <RamadanRound />
    </EntryGate>
  );
}
