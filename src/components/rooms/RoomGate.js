"use client";

import { useEffect } from "react";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { TopBar } from "@/components/layout/TopBar";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/hooks/useAuth";
import { useSaveInvite } from "@/hooks/useRoomInvite";
import { useUsername } from "@/hooks/useUsername";
import { RoomHero } from "./RoomHero";
import { RoomScreen } from "./RoomScreen";

// Quiz rooms are for players with an account and a name. Everyone else sees how to get them.
// code: the room they were invited to, which opens once they are ready.
export function RoomGate({ code, children }) {
  const { user, isGuest } = useAuth();
  const username = useUsername();
  const saveInvite = useSaveInvite();
  const isMissing = isGuest || username === "";

  useEffect(() => {
    if (code && isMissing) saveInvite(code);
  }, [code, isMissing, saveInvite]);

  if (user && username) return children;
  return (
    <RoomScreen hasNav className="pt-6">
      <TopBar title="Play with friends" />
      {isMissing && (
        <div className="my-auto flex flex-col items-center gap-4 text-center">
          <RoomHero />
          <h2 className="font-heading text-[1.75rem] leading-tight font-semibold text-balance">
            {isGuest ? "Sign in to play with friends" : "Choose a name first"}
          </h2>
          <p className="mb-4 max-w-80 text-sm leading-6 text-mint">
            {isGuest
              ? "Quiz rooms are for players with an account. It's free, and you'll be on the leaderboard too."
              : "The other players will see it in the quiz room."}
          </p>
          <div className="w-full">
            {isGuest ? (
              <GoogleButton />
            ) : (
              <Button fullWidth href="/username">
                Choose a name
              </Button>
            )}
          </div>
        </div>
      )}
    </RoomScreen>
  );
}
