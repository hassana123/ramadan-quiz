import { Avatar } from "@/components/ui/Avatar";
import { cn } from "@/lib/cn";
import { GuestBadge } from "./GuestBadge";

// The places are read out as 1, 2, 3, but drawn as 2, 1, 3.
const steps = [
  { box: "order-2", avatar: "size-21 border-star text-2xl", block: "h-30 bg-linear-to-b from-leaf to-leaf-dark" },
  { box: "order-1", avatar: "size-17 border-white text-xl", block: "h-24 bg-white/16" },
  { box: "order-3", avatar: "size-17 border-white text-xl", block: "h-20 bg-white/16" },
];

export function Podium({ players }) {
  return (
    <ol className="flex min-h-70 items-end justify-center gap-2">
      {players.slice(0, 3).map(({ place, username, points, id, isGuest }, index) => {
        const step = steps[index];
        return (
          <li key={id} className={cn("flex min-w-0 flex-1 flex-col items-center text-center", step.box)}>
            {index === 0 && (
              <svg viewBox="0 0 34 24" className="mb-1 w-8.5 fill-star" aria-hidden="true">
                <path d="M3 21 1 5l9 6 7-10 7 10 9-6-2 16z" />
              </svg>
            )}
            <Avatar name={username} className={cn("border-3", step.avatar)} />
            <span className="mt-2 w-full truncate text-sm font-medium">{username}</span>
            {isGuest && <GuestBadge isOnDark />}
            <span className="text-[0.8125rem] text-mint">{points.toLocaleString("en")} points</span>
            <span className={cn("mt-2 w-full rounded-t-2xl pt-2.5 text-[2rem] leading-10 font-bold", step.block)}>
              <span className="sr-only">Place </span>
              {place}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
