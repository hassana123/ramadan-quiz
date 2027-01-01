import { Avatar } from "@/components/ui/Avatar";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

const SHOWN_FREE = 5; // keeps at least one full row, so the room never looks empty

// Everyone waiting in the room, each in a seat. Tap a free one to invite someone.
export function RoomSeats({ players, most, onInvite }) {
  const shown = Math.min(most, Math.max(SHOWN_FREE, Math.ceil((players.length + 1) / 5) * 5));

  return (
    <ul className="grid grid-cols-5 gap-x-2 gap-y-5">
      {players.map(({ name, is_me, is_host, is_here }, index) => (
        <li
          key={`${name}-${index}`}
          className={cn("min-w-0 text-center motion-safe:animate-pop", !is_here && "opacity-50")}
        >
          <span className="relative mx-auto block w-fit">
            <Avatar
              name={name}
              className={cn("size-14 border-3 text-xl", is_me ? "border-star" : "border-white")}
            />
            {is_host && (
              <span className="absolute -top-2.5 -right-1.5 grid size-7 place-items-center rounded-full bg-coffee text-star">
                <Icon name="crown" filled className="size-4.5" />
              </span>
            )}
          </span>
          <span className="mt-2 block truncate text-xs font-medium">{is_me ? "You" : name}</span>
          {(is_host || !is_here) && (
            <span className="block text-[0.6875rem] text-mint">{is_here ? "Host" : "Away"}</span>
          )}
        </li>
      ))}
      {Array.from({ length: Math.max(0, shown - players.length) }, (_, index) => (
        <li key={`free-${index}`} className="text-center">
          <button
            type="button"
            aria-label="Invite a friend to this free seat"
            onClick={onInvite}
            className="mx-auto grid size-14 place-items-center rounded-full border-2 border-dashed border-white/35 text-white/60 focus-visible:outline-3 focus-visible:outline-star"
          >
            <Icon name="plus" className="size-5" />
          </button>
        </li>
      ))}
    </ul>
  );
}
