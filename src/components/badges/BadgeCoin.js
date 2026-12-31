import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

// The round picture of a badge. It is gold once it is earned.
export function BadgeCoin({ icon, isEarned, className = "size-18" }) {
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center rounded-full border-4",
        isEarned
          ? "border-coin bg-linear-to-b from-coin-light to-gold text-coffee"
          : "border-white/20 bg-white/8 text-white/60",
        className,
      )}
    >
      <Icon name={isEarned ? icon : "lock"} className="size-1/2" />
    </span>
  );
}
