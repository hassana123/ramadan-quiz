"use client";

import { Podium } from "@/components/leaderboard/Podium";
import { Button } from "@/components/ui/Button";
import { CloseButton } from "@/components/ui/CloseButton";
import { Icon } from "@/components/ui/Icon";
import { ShareSheet } from "@/components/ui/ShareSheet";
import { useShare } from "@/hooks/useShare";
import { getRoomMessage, rankPlayers } from "@/lib/rooms";
import { getAppUrl } from "@/lib/share";
import { FallingStars } from "./FallingStars";
import { RoomScores } from "./RoomScores";
import { RoomScreen } from "./RoomScreen";

const ON_PODIUM = 3;

function getTitle(winners) {
  if (winners.length === 0) return "No winner this time";
  if (winners.length > 1) return "It's a draw!";
  return winners[0].is_me ? "Masha Allah, you won!" : `${winners[0].name} won!`;
}

export function RoomResults({ game, onLeave }) {
  const { room, isBusy, actionProblem, playAgain } = game;
  const share = useShare();
  const ranked = rankPlayers(room.players);
  const winners = ranked.filter(({ place, points }) => place === 1 && points > 0);
  const me = ranked.find(({ is_me }) => is_me);

  function shareResult() {
    share.open({
      heading: "Share your result",
      title: "Hallaly quiz room",
      text: `I got ${me?.points ?? 0} points in a live quiz with friends on Hallaly. Play with me next time!`,
      url: getAppUrl("/rooms"),
    });
  }

  return (
    <RoomScreen className="pt-6 pb-0">
      {winners.length > 0 && <FallingStars />}
      <CloseButton label="Leave the room" onClick={onLeave} />
      <h1 className="mt-2 mb-4 text-center font-heading text-[clamp(1.6rem,8vw,2.1rem)] leading-tight font-semibold wrap-anywhere">
        {getTitle(winners)}
      </h1>
      {winners.length > 0 ? (
        <>
          <Podium
            players={ranked.slice(0, ON_PODIUM).map(({ name, ...player }, index) => ({
              ...player,
              id: index,
              username: name,
            }))}
          />
          <div className="border-t-4 border-leaf pt-5">
            <RoomScores players={room.players} startsAt={ON_PODIUM + 1} />
          </div>
        </>
      ) : (
        <RoomScores players={room.players} />
      )}

      <div className="sticky bottom-0 -mx-4 mt-auto bg-linear-to-t from-night from-80% to-transparent px-4 pt-9 pb-5 text-center">
        {(actionProblem || !room.is_host) && (
          <p role="status" className="mb-4 text-sm text-mint">
            {actionProblem ? getRoomMessage(actionProblem) : "The host can start another game."}
          </p>
        )}
        <div className="flex gap-3">
          <Button
            variant="outline"
            className="min-h-15 flex-1 rounded-2xl"
            icon={<Icon name="share" className="size-5" />}
            onClick={shareResult}
          >
            Share
          </Button>
          {room.is_host && (
            <Button
              variant="gold"
              className="min-h-15 flex-[2] rounded-2xl"
              icon={<Icon name="restart" className="size-5" />}
              isLoading={isBusy}
              onClick={playAgain}
            >
              Play again
            </Button>
          )}
        </div>
      </div>
      <ShareSheet {...share.sheet} />
    </RoomScreen>
  );
}
