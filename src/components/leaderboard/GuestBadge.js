import { cn } from "@/lib/cn";

// Shows that a player has no account.
export function GuestBadge({ isOnDark = false }) {
  return (
    <span
      className={cn(
        "inline-block shrink-0 rounded-full px-2 py-0.5 text-[0.6875rem] leading-4 font-semibold",
        isOnDark ? "bg-white/20 text-white" : "bg-tint-gold text-coffee",
      )}
    >
      Guest
    </span>
  );
}
