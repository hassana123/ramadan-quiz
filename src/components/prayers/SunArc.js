import { TIMES } from "@/lib/prayerTimes";
import { getMoonPoint, getSunLine, getSunPoint, HEIGHT, HORIZON, WIDTH } from "@/lib/sunPath";

function Sun({ x, y }) {
  return (
    <g style={{ transform: `translate(${x}px, ${y}px)` }}>
      <circle r="30" fill="url(#sun-glow)" />
      <circle r="17" className="fill-star/25 motion-safe:animate-twinkle" />
      <circle r="10.500" className="fill-star" />
      <circle cx="-3" cy="-3" r="5" className="fill-white/45" />
    </g>
  );
}

function Moon({ x, y }) {
  return (
    <g style={{ transform: `translate(${x}px, ${y}px)` }}>
      <circle r="30" fill="url(#sun-glow)" opacity="0.500" />
      <path d="M8.500 4.500A10.500 10.500 0 1 1-2.500-10a8.500 8.500 0 0 0 11 14.500z" className="fill-tint-gold" />
    </g>
  );
}

// Today's sky: where the sun is now, on its way past each prayer. The words are in the list below it.
export function SunArc({ now, times, next }) {
  const moon = getMoonPoint(now, times);
  const sun = getSunPoint(now, times);
  const line = getSunLine(times);

  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full overflow-visible" aria-hidden="true">
      <defs>
        <radialGradient id="sun-glow">
          <stop offset="0" stopColor="var(--color-star)" stopOpacity="0.550" />
          <stop offset="1" stopColor="var(--color-star)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="horizon" x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.500" stopColor="#fff" stopOpacity="0.700" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <clipPath id="passed">
          <rect x="0" y="0" width={Math.max(0, sun.x)} height={HEIGHT} />
        </clipPath>
      </defs>
      <path d={line} className="fill-none stroke-white/35" strokeWidth="1.500" strokeDasharray="1 6" strokeLinecap="round" />
      {!moon && (
        <path d={line} className="fill-none stroke-star" strokeWidth="2" strokeLinecap="round" clipPath="url(#passed)" />
      )}
      <rect x="0" y={HORIZON} width={WIDTH} height="1" fill="url(#horizon)" />
      {TIMES.filter(({ isPrayer }) => isPrayer).map(({ id }) => {
        const { x, y } = getSunPoint(times[id], times);
        const isNext = next.id === id;
        return (
          <g key={id}>
            {isNext && <circle cx={x} cy={y} r="9" className="fill-none stroke-star" strokeWidth="1.500" />}
            <circle cx={x} cy={y} r="4.500" className={isNext ? "fill-star" : "fill-white"} />
          </g>
        );
      })}
      {moon ? <Moon {...moon} /> : <Sun {...sun} />}
    </svg>
  );
}
