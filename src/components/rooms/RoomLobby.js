"use client";

import { NightScreen } from "@/components/layout/NightScreen";
import { Button } from "@/components/ui/Button";
import { CloseButton } from "@/components/ui/CloseButton";
import { Icon } from "@/components/ui/Icon";
import { ShareSheet } from "@/components/ui/ShareSheet";
import { useShare } from "@/hooks/useShare";
import { getRoomMessage, getRoomPath, MIN_PLAYERS } from "@/lib/rooms";
import { getAppUrl } from "@/lib/share";
import { RoomPlayers } from "./RoomPlayers";

// Before the game: the code to share, and who is here.
export function RoomLobby({ game, onLeave }) {
  const { room, isBusy, actionProblem, start } = game;
  const share = useShare();
  const isAlone = room.players.length < MIN_PLAYERS;

  function invite() {
    share.open({
      heading: "Invite to this room",
      title: "Hallaly quiz room",
      text: `Join my quiz room on Hallaly. The code is ${room.code}. First right answer gets the points!`,
      url: getAppUrl(getRoomPath(room.code)),
    });
  }

  return (
    <NightScreen className="pt-6 pb-5">
      <CloseButton label="Leave the room" onClick={onLeave} />
      <div className="mt-4 rounded-[28px] bg-white/12 px-5 py-6 text-center">
        <h1 className="font-heading text-sm text-mint">Room code</h1>
        <p
          aria-label={[...room.code].join(" ")}
          className="mt-1 font-heading text-[clamp(2rem,12vw,3rem)] leading-tight font-semibold tracking-[0.18em]"
        >
          {room.code}
        </p>
        <Button
          variant="gold"
          className="mt-4 min-h-13 px-7"
          icon={<Icon name="invite" className="size-5" />}
          onClick={invite}
        >
          Invite friends
        </Button>
      </div>

      <h2 className="mt-7 mb-3 font-heading text-lg font-medium">
        Players <span className="text-mint">{room.players.length} of {room.most_players}</span>
      </h2>
      <RoomPlayers players={room.players} />

      <div className="mt-auto pt-8 text-center">
        <p role="status" className="mb-4 min-h-5 text-sm text-mint">
          {actionProblem && getRoomMessage(actionProblem)}
          {!actionProblem && isAlone && "Waiting for someone to join..."}
          {!actionProblem && !isAlone && !room.is_host && "Waiting for the host to start..."}
        </p>
        {room.is_host && (
          <Button fullWidth disabled={isAlone} isLoading={isBusy} onClick={start}>
            Start the game
          </Button>
        )}
      </div>
      <ShareSheet {...share.sheet} />
    </NightScreen>
  );
}
