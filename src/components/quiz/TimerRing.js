const RADIUS = 23;
const LENGTH = 2 * Math.PI * RADIUS;

// Only draws the timer. useCountdown does the counting.
export function TimerRing({ secondsLeft, totalSeconds }) {
  const share = totalSeconds > 0 ? secondsLeft / totalSeconds : 0;

  return (
    <div
      role="timer"
      aria-label={`${secondsLeft} seconds left`}
      className="relative grid size-13 place-items-center"
    >
      <svg viewBox="0 0 52 52" className="absolute inset-0 transform-[rotate(-90deg)]" aria-hidden="true">
        <circle cx="26" cy="26" r={RADIUS} fill="none" stroke={share > 0 ? "currentColor" : "#ff8a80"} strokeOpacity={share > 0 ? 0.25 : 1} strokeWidth="3" />
        {share > 0 && (
          <circle
            cx="26"
            cy="26"
            r={RADIUS}
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={LENGTH}
            strokeDashoffset={LENGTH * (1 - share)}
          />
        )}
      </svg>
      <span aria-hidden="true" className="tabular-nums">
        {String(secondsLeft).padStart(2, "0")}
      </span>
    </div>
  );
}
