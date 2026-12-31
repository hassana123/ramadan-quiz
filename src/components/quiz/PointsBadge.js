import { CoinIcon } from "@/components/ui/CoinIcon";

export function PointsBadge({ points }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-coffee-light py-1 pr-1 pl-3 text-white">
      <strong className="tabular-nums">{points.toLocaleString("en")}</strong>
      <span className="text-xs">points</span>
      <CoinIcon className="size-7 shrink-0" />
    </span>
  );
}
