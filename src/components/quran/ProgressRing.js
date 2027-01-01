const RADIUS = 51;
const LENGTH = 2 * Math.PI * RADIUS;

export function ProgressRing({ percent }) {
  return (
    <div className="relative grid size-29 shrink-0 place-items-center">
      <svg viewBox="0 0 116 116" className="absolute inset-0 transform-[rotate(-90deg)]" fill="none" strokeWidth="10" aria-hidden="true">
        <circle cx="58" cy="58" r={RADIUS} className="stroke-white/20" />
        {percent > 0 && (
          <circle
            cx="58"
            cy="58"
            r={RADIUS}
            strokeLinecap="round"
            strokeDasharray={LENGTH}
            strokeDashoffset={LENGTH * (1 - percent / 100)}
            className="stroke-star"
          />
        )}
      </svg>
      <strong className="font-heading text-2xl">{percent}%</strong>
    </div>
  );
}
