"use client";

import { NightScreen } from "@/components/layout/NightScreen";
import { TopBar } from "@/components/layout/TopBar";
import { useCanSeeDuas } from "@/hooks/useCanSeeDuas";

// Until someone with knowledge has checked every dua, only admins can open them.
export function DuaGate({ children }) {
  if (useCanSeeDuas()) return children;
  return (
    <NightScreen className="pt-6">
      <TopBar title="Duas" />
      <p className="my-auto pb-24 text-center leading-6.5 text-balance">
        The duas are being checked carefully. They will be here soon, in sha&apos; Allah.
      </p>
    </NightScreen>
  );
}
