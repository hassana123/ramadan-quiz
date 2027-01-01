"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { CloseButton } from "@/components/ui/CloseButton";
import { Icon } from "@/components/ui/Icon";
import { ShareSheet } from "@/components/ui/ShareSheet";
import { useCopy } from "@/hooks/useCopy";
import { useShare } from "@/hooks/useShare";
import { getRoomMessage, getRoomPath, MIN_PLAYERS } from "@/lib/rooms";
import { getAppUrl } from "@/lib/share";
import { LeaveDialog } from "./LeaveDialog";
import { RoomScreen } from "./RoomScreen";
import { RoomSeats } from "./RoomSeats";

function getStatus({ isAlone, isFull, isHost }) {
  if (isAlone) return "Waiting for someone to join...";
  if (isFull && isHost) return "The room is full. Start when you're ready.";
  return isHost ? "Everyone here? Start when you're ready." : "Waiting for the host to start...";
}

// Before the game: the code to share, and who is here.
export function RoomLobby({ game, ...exits }) {
  const [isLeaving, setIsLeaving] = useState(false);
  const { room, isBusy, actionProblem, start } = game;
  const share = useShare();
  const { result, copy } = useCopy();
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
    <RoomScreen className="pt-6 pb-0">
      <div className="grid grid-cols-[1fr_auto_1fr] items-center">
        <CloseButton label="Leave the room" onClick={() => setIsLeaving(true)} />
        <p className="font-heading text-lg font-medium">Quiz room</p>
      </div>

      <section className="mt-6 rounded-[28px] bg-page px-5 py-6 text-center text-ink shadow-[0_7px_0_var(--color-mist)]">
        <h1 className="text-sm text-muted">Share this code with your friends</h1>
        <p aria-label={[...room.code].join(" ")} className="mt-3 grid grid-cols-6 gap-1.5">
          {[...room.code].map((letter, index) => (
            <span
              key={index}
              aria-hidden="true"
              className="grid h-15 place-items-center rounded-2xl bg-night font-heading text-[1.75rem] font-semibold text-star"
            >
              {letter}
            </span>
          ))}
        </p>
        <div className="mt-5 flex gap-2.5">
          <Button variant="plain" className="min-h-13 rounded-2xl" onClick={() => copy(room.code)}>
            {result === "copied" ? "Copied" : "Copy"}
          </Button>
          <Button
            variant="gold"
            className="min-h-13 flex-1 rounded-2xl"
            icon={<Icon name="invite" className="size-5" />}
            onClick={invite}
          >
            Invite friends
          </Button>
        </div>
      </section>

      <h2 className="mt-9 mb-5 text-center font-heading text-lg font-medium">
        In the room <span className="text-mint">{room.players.length} of {room.most_players}</span>
      </h2>
      <RoomSeats players={room.players} most={room.most_players} onInvite={invite} />

      <div className="sticky bottom-0 -mx-4 mt-auto bg-linear-to-t from-night from-75% to-transparent px-4 pt-10 pb-6 text-center">
        <p role="status" className="min-h-5 text-sm text-mint">
          {actionProblem ? getRoomMessage(actionProblem) : getStatus({ isAlone, isFull: room.players.length >= room.most_players, isHost: room.is_host })}
        </p>
        {room.is_host && (
          <Button
            variant="gold"
            fullWidth
            className="mt-4 min-h-16 rounded-3xl text-lg"
            disabled={isAlone}
            isLoading={isBusy}
            onClick={start}
          >
            Start the game
          </Button>
        )}
      </div>
      <LeaveDialog room={room} isOpen={isLeaving} onClose={() => setIsLeaving(false)} {...exits} />
      <ShareSheet {...share.sheet} />
    </RoomScreen>
  );
}
