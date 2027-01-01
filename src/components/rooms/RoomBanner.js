"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Icon } from "@/components/ui/Icon";
import { useMyRoom } from "@/hooks/useMyRoom";
import { getRoomPath } from "@/lib/rooms";

function ConfirmClose({ room, onClose, onConfirm }) {
  const [isBusy, setIsBusy] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);

  async function confirm() {
    setIsBusy(true);
    setHasFailed(false);
    if (await onConfirm()) return onClose();
    setHasFailed(true);
    setIsBusy(false);
  }

  return (
    <div className="px-5 pt-7 pb-6 text-center">
      <h2 className="font-heading text-[1.4rem] font-medium">
        {room.is_creator ? "End this room?" : "Leave this room?"}
      </h2>
      <p className="mt-2 mb-6 text-[0.95rem] leading-6 text-ink/75">
        {room.is_creator
          ? "It closes for everyone in it."
          : "You'll give up your place, and any points you have in this game."}
      </p>
      {hasFailed && (
        <p role="alert" className="mb-4 text-sm text-error">
          That didn&apos;t work. Check your connection and try again.
        </p>
      )}
      <div className="flex gap-3">
        <Button variant="plain" className="flex-1" onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant="danger"
          className="flex-1 text-sm"
          isLoading={isBusy}
          onClick={confirm}
        >
          {room.is_creator ? "End it" : "Leave"}
        </Button>
      </div>
    </div>
  );
}

// At the top of the app's main pages while someone is still in a quiz room they went out of.
export function RoomBanner() {
  const { room, close } = useMyRoom();
  const [isAsking, setIsAsking] = useState(false);
  if (!room) return null;

  return (
    <aside aria-label="Your quiz room" className="bg-coffee text-white">
      <div className="mx-auto flex w-full max-w-md items-center gap-2.5 px-4 py-2.5">
        <Icon name="people" className="size-6 shrink-0 text-star" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">
            {room.status === "playing" ? "Game still going" : "Room still open"}
          </p>
          <p className="truncate text-xs text-tint-gold">
            {room.is_creator ? `Code ${room.code}` : `${room.host}'s room`} · {room.player_count} of{" "}
            {room.most_players}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsAsking(true)}
          className="min-h-11 shrink-0 rounded-xl px-2 text-sm font-medium underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-star"
        >
          {room.is_creator ? "End" : "Leave"}
        </button>
        <Button variant="gold" href={getRoomPath(room.code)} className="shrink-0 text-sm">
          Go back
        </Button>
      </div>
      <Dialog isOpen={isAsking} onClose={() => setIsAsking(false)} label={room.is_creator ? "End this room?" : "Leave this room?"}>
        <ConfirmClose room={room} onClose={() => setIsAsking(false)} onConfirm={close} />
      </Dialog>
    </aside>
  );
}
