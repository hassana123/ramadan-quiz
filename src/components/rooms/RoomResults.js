"use client";

import { NightScreen } from "@/components/layout/NightScreen";
import { Button } from "@/components/ui/Button";
import { CloseButton } from "@/components/ui/CloseButton";
import { CoinIcon } from "@/components/ui/CoinIcon";
import { ShareSheet } from "@/components/ui/ShareSheet";
import { useShare } from "@/hooks/useShare";
import { getRoomMessage, rankPlayers } from "@/lib/rooms";
import { getAppUrl } from "@/lib/share";
import { RoomPlayers } from "./RoomPlayers";

function getTitle(players) {
  const winners = rankPlayers(players).filter(({ place, points }) => place === 1 && points > 0);
  if (winners.length === 0) return "No winner this time";
  if (winners.length > 1) return "It's a draw!";
  return winners[0].is_me ? "Masha Allah, you won!" : `${winners[0].name} won!`;
}

export function RoomResults({ game, onLeave }) {
  const { room, isBusy, actionProblem, playAgain } = game;
  const share = useShare();
  const me = room.players.find(({ is_me }) => is_me);

  function shareResult() {
    share.open({
      heading: "Share your result",
      title: "Hallaly quiz room",
      text: `I got ${me?.points ?? 0} points in a live quiz with friends on Hallaly. Play with me next time!`,
      url: getAppUrl("/rooms"),
    });
  }

  return (
    <NightScreen className="pt-6 pb-5">
      <CloseButton label="Leave the room" onClick={onLeave} />
      <CoinIcon className="mx-auto size-28 motion-safe:animate-pop" />
      <h1 className="mt-4 mb-6 text-center font-heading text-[1.75rem] leading-tight font-medium wrap-anywhere">
        {getTitle(room.players)}
      </h1>
      <RoomPlayers players={room.players} showsPoints />
      <div className="mt-auto flex flex-col items-center gap-4 pt-8 text-center">
        <p role="status" className="min-h-5 text-sm text-mint">
          {actionProblem && getRoomMessage(actionProblem)}
          {!actionProblem && !room.is_host && "The host can start another game."}
        </p>
        {room.is_host && (
          <Button fullWidth isLoading={isBusy} onClick={playAgain}>
            Play again
          </Button>
        )}
        <Button variant="link" onClick={shareResult}>
          Share with friends
        </Button>
      </div>
      <ShareSheet {...share.sheet} />
    </NightScreen>
  );
}
