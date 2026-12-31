import Link from "next/link";
import { cn } from "@/lib/cn";

// A surah someone is learning, with how far they've got.
export function SurahRow({ surah }) {
  const { number, name, arabic, verses, learned, isDone } = surah;
  return (
    <li>
      <Link
        href={`/memorization/session?surah=${number}${isDone ? "&review=1" : ""}`}
        className="flex min-h-22 items-center gap-3.5 rounded-[20px] border border-line/20 bg-white px-4.5 py-3 focus-visible:outline-3 focus-visible:outline-star"
      >
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-baseline justify-between gap-x-3">
            <span className="font-medium">{name}</span>
            <span className={cn("text-sm", isDone ? "text-leaf-dark" : "text-muted")}>
              {isDone ? `All ${verses} learned` : `${learned.length} of ${verses} verses`}
            </span>
          </span>
          <span aria-hidden="true" className="mt-1.5 block h-2 overflow-hidden rounded-full bg-mist">
            <span
              className="block h-full rounded-full bg-leaf"
              style={{ width: `${(learned.length / verses) * 100}%` }}
            />
          </span>
        </span>
        <span lang="ar" dir="rtl" className="w-19 shrink-0 text-left font-arabic text-[1.4rem] leading-9 text-night">
          {arabic}
        </span>
      </Link>
    </li>
  );
}
