"use client";

import { useRouter } from "next/navigation";
import { NightScreen } from "@/components/layout/NightScreen";
import { Button } from "@/components/ui/Button";
import { useQueryParam } from "@/hooks/useQueryParam";
import { useRoom } from "@/hooks/useRoom";
import { useVisit } from "@/hooks/useVisit";
import { cleanRoomCode, getRoomMessage, isFinal } from "@/lib/rooms";
import { RoomGate } from "./RoomGate";
import { RoomLobby } from "./RoomLobby";
import { RoomQuestion } from "./RoomQuestion";
import { RoomResults } from "./RoomResults";

const screens = { lobby: RoomLobby, playing: RoomQuestion, finished: RoomResults };

function OpenRoom({ code }) {
  const router = useRouter();
  const game = useRoom(code);
  const { room, problem } = game;

  function leave() {
    game.leave();
    router.push("/rooms");
  }

  if (room && !isFinal(problem)) {
    const Screen = screens[room.status];
    // A new question starts fresh, so nothing of the last one stays on the screen.
    return (
      <>
        <Screen key={room.question?.number ?? room.status} game={game} onLeave={leave} />
        {problem && (
          <p role="alert" className="fixed inset-x-0 top-0 z-30 bg-coffee px-4 py-2 text-center text-sm text-white">
            Connection lost. Trying again...
          </p>
        )}
      </>
    );
  }
  return (
    <NightScreen className="items-center justify-center gap-6 text-center">
      <p role="status">{problem ? getRoomMessage(problem) : "Opening the room..."}</p>
      {problem && (
        <Button fullWidth href="/rooms">
          Go back
        </Button>
      )}
    </NightScreen>
  );
}

// The address says which room: /rooms/play?code=AB3K9Z
export function RoomPage() {
  const code = cleanRoomCode(useQueryParam("code"));
  const visit = useVisit();

  return (
    <RoomGate code={code}>
      <OpenRoom key={`${code}-${visit}`} code={code} />
    </RoomGate>
  );
}
