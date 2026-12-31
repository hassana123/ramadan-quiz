import { EntryGate } from "@/components/layout/EntryGate";

export default function HomeLayout({ children }) {
  return <EntryGate>{children}</EntryGate>;
}
