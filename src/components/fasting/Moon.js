import { cn } from "@/lib/cn";
import { getMoonPath } from "@/lib/fasting";

// The moon as it looks that night. It lights up when the day was fasted.
export function Moon({ day, state, className }) {
  return (
    <svg viewBox="-20 -20 40 40" className={className} aria-hidden="true">
      <circle r="16" className={cn("stroke-white/25", state === "missed" ? "fill-none" : "fill-white/8")} strokeDasharray={state === "missed" ? "3 3" : undefined} />
      {state === "fasted" && <circle r="19" className="fill-star/15" />}
      <path
        d={getMoonPath(day, 16)}
        className={cn(state === "fasted" ? "fill-star" : state === "missed" ? "fill-none" : "fill-white/20")}
      />
      {state === "fasted" && (
        <g className="fill-coin/30" clipPath={`path("${getMoonPath(day, 16)}")`}>
          <circle cx="6" cy="-5" r="2.500" />
          <circle cx="-6" cy="4" r="3" />
          <circle cx="9" cy="6" r="1.500" />
        </g>
      )}
    </svg>
  );
}
