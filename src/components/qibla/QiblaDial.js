import { cn } from "@/lib/cn";

const TICKS = Array.from({ length: 72 }, (_, index) => index * 5);
const SIDES = [["N", 0], ["E", 90], ["S", 180], ["W", 270]];

function Kaaba() {
  return (
    <g>
      <path d="M-15-12 0-18l15 6v22L0 17l-15-7z" className="fill-ink" />
      <path d="M-15-12 0-6l15-6M0-6v23" className="fill-none stroke-white/25" />
      <path d="M-15-6.500 0-.500l15-6v4.500L0 4l-15-6z" className="fill-star" />
      <path d="M5 15.200V7.500l5-2v7.700z" className="fill-gold" />
    </g>
  );
}

// A compass that turns with the phone. qibla and heading are degrees clockwise from north.
export function QiblaDial({ qibla, heading, isFacing }) {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[min(22rem,calc(var(--screen)-19rem))]">
      <div
        aria-hidden="true"
        className={cn(
          "absolute inset-0 rounded-full bg-[radial-gradient(closest-side,rgb(255_200_0/0.450),transparent)] transition-opacity duration-500",
          isFacing ? "opacity-100" : "opacity-0",
        )}
      />
      <svg viewBox="-170 -170 340 340" className="relative size-full" aria-hidden="true">
        <circle r="150" className="fill-hill-dark/70 stroke-white/20" />
        <g
          className="motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out"
          style={{ transform: `rotate(${-heading}deg)` }}
        >
          {TICKS.map((angle) => (
            <path
              key={angle}
              d={angle % 30 ? "M0-142v7" : "M0-142v12"}
              className={angle % 30 ? "stroke-white/35" : "stroke-white/80"}
              strokeWidth="1.500"
              transform={`rotate(${angle})`}
            />
          ))}
          {SIDES.map(([side, angle]) => (
            <g key={side} transform={`rotate(${angle}) translate(0 -112)`}>
              <text
                style={{ transform: `rotate(${heading - angle}deg)` }}
                textAnchor="middle"
                dominantBaseline="central"
                className={cn("font-heading text-[18px] font-medium", side === "N" ? "fill-star" : "fill-white/80")}
              >
                {side}
              </text>
            </g>
          ))}
          <g transform={`rotate(${qibla})`}>
            <path d="M0-20-7-8h14z" transform="translate(0 -66)" className="fill-star" />
            <path d="M0-72V-20" className="stroke-star" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 7" />
            {/* The Kaaba stays upright, however the dial is turned. */}
            <g transform="translate(0 -150)">
              <circle r="26" className={isFacing ? "fill-star" : "fill-white"} />
              <g style={{ transform: `rotate(${heading - qibla}deg)` }}>
                <Kaaba />
              </g>
            </g>
          </g>
        </g>
        {/* You, on your prayer mat, facing the top of the phone. */}
        <g>
          <rect x="-17" y="-25" width="34" height="54" rx="4" className="fill-leaf-dark stroke-star" strokeWidth="1.500" />
          <path d="M-10 22V-4C-10-12 0-17 0-17s10 5 10 13v26z" className="fill-night stroke-star/60" />
        </g>
        <path d="M0-168l-8-2h16z" className="fill-white" />
      </svg>
    </div>
  );
}
