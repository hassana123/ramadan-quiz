import { SheetScreen } from "@/components/layout/SheetScreen";
import { Lanterns } from "@/components/onboarding/Lanterns";
import { UsernameForm } from "@/components/onboarding/UsernameForm";
import { Logo } from "@/components/ui/Logo";

export const metadata = { title: "Your name" };

export default function UsernamePage() {
  return (
    <SheetScreen header={<Logo className="w-27" />} art={<Lanterns className="-top-11" />}>
      <UsernameForm />
    </SheetScreen>
  );
}
