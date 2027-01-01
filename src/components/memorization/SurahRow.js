import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

const RADIUS = 21;
const LENGTH = 2 * Math.PI * RADIUS;

// The surah's number, in a ring that closes as its verses are learned.
function Ring({ number, share, isDone }) {
  return (
    <span className="relative grid size-13 shrink-0 place-items-center">
      <svg viewBox="0 0 48 48" fill="none" strokeWidth="5" className="absolute inset-0 transform-[rotate(-90deg)]" aria-hidden="true">
        <circle cx="24" cy="24" r={RADIUS} className={isDone ? "fill-leaf-dark stroke-leaf-dark" : "stroke-mist"} />
        {share > 0 && !isDone && (
          <circle
            cx="24"
            cy="24"
            r={RADIUS}
            strokeLinecap="round"
            strokeDasharray={LENGTH}
            strokeDashoffset={LENGTH * (1 - share)}
            className="stroke-leaf"
          />
        )}
      </svg>
      <span className={cn("relative text-sm font-bold", isDone ? "text-white" : "text-night")}>
        {isDone ? <Icon name="check" className="size-6 [stroke-width:3]" /> : number}
      </span>
    </span>
  );
}

// A surah someone is learning, with how far they've got.
export function SurahRow({ surah }) {
  const { number, name, arabic, verses, learned, isDone } = surah;
  return (
    <li>
      <Link
        href={`/memorization/session?surah=${number}${isDone ? "&review=1" : ""}`}
        className="flex min-h-20 items-center gap-3.5 rounded-3xl border border-line/15 bg-white px-4 py-3 shadow-[0_6px_18px_rgb(11_58_27/0.07)] transition focus-visible:outline-3 focus-visible:outline-star active:scale-[0.98]"
      >
        <Ring number={number} share={learned.length / verses} isDone={isDone} />
        <span className="min-w-0 flex-1">
          <span className="block font-medium">{name}</span>
          <span className={cn("block text-sm", isDone ? "text-leaf-dark" : "text-muted")}>
            {isDone ? `All ${verses} verses learned` : `${learned.length} of ${verses} verses`}
          </span>
        </span>
        <span lang="ar" dir="rtl" className="shrink-0 font-arabic text-[1.4rem] leading-9 text-night">
          {arabic}
        </span>
      </Link>
    </li>
  );
}
