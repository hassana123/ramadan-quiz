"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { useQueryParam } from "@/hooks/useQueryParam";
import { useRoom } from "@/hooks/useRoom";
import { useVisit } from "@/hooks/useVisit";
import { cleanRoomCode, getRoomMessage, isFinal } from "@/lib/rooms";
import { RoomGate } from "./RoomGate";
import { RoomLobby } from "./RoomLobby";
import { RoomQuestion } from "./RoomQuestion";
import { RoomResults } from "./RoomResults";
import { RoomScreen } from "./RoomScreen";

const screens = { lobby: RoomLobby, playing: RoomQuestion, finished: RoomResults };

function OpenRoom({ code }) {
  const router = useRouter();
  const game = useRoom(code);
  const { room, problem } = game;

  // Going out keeps their place: a banner on the other pages takes them back.
  const goOut = () => router.push("/rooms");
  async function leave() {
    await game.leave();
    goOut();
  }
  async function end() {
    await game.end();
    goOut();
  }

  if (room && !isFinal(problem)) {
    const Screen = screens[room.status];
    // A new question starts fresh, so nothing of the last one stays on the screen.
    return (
      <>
        <Screen key={room.question?.number ?? room.status} game={game} onGoOut={goOut} onLeave={leave} onEnd={end} />
        {problem && (
          <p role="alert" className="fixed inset-x-0 top-0 z-30 bg-coffee px-4 py-2 text-center text-sm text-white">
            Connection lost. Trying again...
          </p>
        )}
      </>
    );
  }
  return (
    <RoomScreen className="items-center justify-center gap-6 text-center">
      <p role="status">{problem ? getRoomMessage(problem) : "Opening the room..."}</p>
      {problem && (
        <Button fullWidth href="/rooms">
          Go back
        </Button>
      )}
    </RoomScreen>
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
