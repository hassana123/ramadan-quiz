import { Home } from "@/components/home/Home";
import { EntryGate } from "@/components/layout/EntryGate";

export const metadata = { title: "Home" };

export default function HomePage() {
  return (
    <EntryGate>
      <Home />
    </EntryGate>
  );
}
