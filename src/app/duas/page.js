import { DuaGate } from "@/components/duas/DuaGate";
import { Duas } from "@/components/duas/Duas";

export const metadata = { title: "Duas" };

export default function DuasPage() {
  return (
    <DuaGate>
      <Duas />
    </DuaGate>
  );
}
