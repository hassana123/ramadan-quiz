import { Avatar } from "@/components/ui/Avatar";
import { cn } from "@/lib/cn";
import { GuestBadge } from "./GuestBadge";

// Put these inside an <ol>.
export function LeaderboardRow({ rank, name, points, isMe = false, isGuest = false }) {
  return (
    <li
      className={cn(
        "flex items-center gap-4 rounded-[20px] border border-line/20 px-5 py-4",
        isMe ? "bg-selected" : "bg-white",
      )}
    >
      <span
        className={cn(
          "grid size-8 shrink-0 place-items-center rounded-full text-xs font-medium",
          rank === 1 ? "bg-night text-white" : "border border-line/40",
        )}
      >
        {rank}
      </span>
      <Avatar name={name} />
      <div className="min-w-0">
        <p className="flex items-center gap-2">
          <span className="truncate font-medium">
            {name}
            {isMe && " (you)"}
          </span>
          {isGuest && <GuestBadge />}
        </p>
        <p className="text-sm text-muted">{points.toLocaleString("en")} points</p>
      </div>
    </li>
  );
}
