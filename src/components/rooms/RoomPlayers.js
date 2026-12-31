import { Avatar } from "@/components/ui/Avatar";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { rankPlayers } from "@/lib/rooms";

// The players of a room. showsPoints: puts the best first, with their points.
export function RoomPlayers({ players, showsPoints = false }) {
  const list = showsPoints ? rankPlayers(players) : players;

  return (
    <ul className="space-y-2.5">
      {list.map(({ name, points, place, is_me, is_host, is_here }, index) => (
        <li
          key={`${name}-${index}`}
          className={cn(
            "flex min-h-16 items-center gap-3 rounded-[20px] px-4 py-2.5",
            is_me ? "bg-white text-ink" : "bg-white/12",
            !is_here && "opacity-55",
          )}
        >
          {showsPoints && <strong className="w-5 text-center tabular-nums">{place}</strong>}
          <Avatar name={name} className="size-11" />
          <span className="min-w-0 flex-1">
            <span className="block truncate font-medium">
              {name}
              {is_me && " (you)"}
            </span>
            {(is_host || !is_here) && (
              <span className={cn("block text-xs", is_me ? "text-muted" : "text-mint")}>
                {is_here ? "Host" : "Away"}
              </span>
            )}
          </span>
          {showsPoints ? (
            <strong className="tabular-nums">{points}</strong>
          ) : (
            is_host && <Icon name="crown" className="size-6 text-coin" />
          )}
        </li>
      ))}
    </ul>
  );
}
