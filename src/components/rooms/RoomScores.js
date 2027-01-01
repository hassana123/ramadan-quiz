import { Avatar } from "@/components/ui/Avatar";
import { cn } from "@/lib/cn";
import { rankPlayers } from "@/lib/rooms";

// The points so far, best first. Each bar is as long as that player's share of the top score.
export function RoomScores({ players, startsAt = 1 }) {
  const ranked = rankPlayers(players);
  const top = Math.max(1, ranked[0]?.points ?? 0);

  return (
    <ol start={startsAt} className="space-y-2.5">
      {ranked.slice(startsAt - 1).map(({ name, points, place, is_me, is_here }, index) => (
        <li
          key={`${name}-${index}`}
          className={cn(
            "flex items-center gap-3 rounded-[20px] px-3.5 py-2.5",
            is_me ? "bg-white text-ink" : "bg-white/12",
            !is_here && "opacity-55",
          )}
        >
          <strong className="w-5 text-center tabular-nums">{place}</strong>
          <Avatar name={name} className="size-10 text-base" />
          <span className="min-w-0 flex-1">
            <span className="flex justify-between gap-3">
              <span className="truncate text-sm font-medium">
                {name}
                {is_me && " (you)"}
                {!is_here && " · Away"}
              </span>
              <strong className="text-sm tabular-nums">{points}</strong>
            </span>
            <span
              aria-hidden="true"
              className={cn("mt-1.5 block h-2 overflow-hidden rounded-full", is_me ? "bg-mist" : "bg-white/15")}
            >
              <span
                className={cn("block h-full rounded-full transition-[width] duration-700", is_me ? "bg-leaf" : "bg-star")}
                style={{ width: `${(points / top) * 100}%` }}
              />
            </span>
          </span>
        </li>
      ))}
    </ol>
  );
}
