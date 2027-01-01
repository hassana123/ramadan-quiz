import { formatLeft, formatTime } from "@/lib/prayerTimes";

function getHeading({ isFasting, isTomorrow }) {
  if (isFasting) return "Iftar in";
  return isTomorrow ? "Tomorrow's fast begins in" : "Suhoor ends in";
}

// The day's fast in Ramadan: a string of dates, eaten up one by one until iftar.
const DATES = 12;

export function FastCard({ fast, place }) {
  const passed = Math.round(fast.share * DATES);
  return (
    <section aria-label="Today's fast" className="rounded-[28px] border border-star/40 bg-coffee/80 px-5 py-4">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-sm text-tint-gold">{getHeading(fast)}</h2>
        <p className="font-heading text-xl font-medium text-star tabular-nums">{formatLeft(fast.left)}</p>
      </div>
      <div aria-hidden="true" className="mt-3 flex items-center justify-between">
        {Array.from({ length: DATES }, (_, index) => (
          <svg key={index} viewBox="0 0 16 24" className="h-6 w-4">
            <path
              d="M8 2c4 0 6 5 6 10s-2 10-6 10-6-5-6-10 2-10 6-10z"
              className={index < passed ? "fill-star" : "fill-white/15"}
            />
            {index < passed && <path d="M6 7c-1 3-1 7 0 10" className="fill-none stroke-white/60" strokeWidth="1.500" strokeLinecap="round" />}
          </svg>
        ))}
      </div>
      <div className="mt-3 flex justify-between text-sm">
        <p>
          <span className="block text-xs text-tint-gold">Suhoor ends</span>
          <strong>{formatTime(fast.suhoor, place)}</strong>
        </p>
        <p className="text-right">
          <span className="block text-xs text-tint-gold">Iftar</span>
          <strong>{formatTime(fast.iftar, place)}</strong>
        </p>
      </div>
    </section>
  );
}
