import Link from "next/link";
import { cn } from "@/lib/cn";

const spoken = { done: "finished", reading: "reading now", waiting: "not read yet" };
const looks = {
  done: "bg-leaf-dark text-white shadow-[0_3px_0_#235813]",
  reading: "bg-tint-gold text-coffee shadow-[0_3px_0_var(--color-gold)]",
  waiting: "bg-mist/70 text-night shadow-[0_3px_0_var(--color-mist)]",
};

// The 30 parts of the Qur'an at a glance. Each one fills as its pages are read.
export function JuzGrid({ juzs }) {
  return (
    <ul className="grid grid-cols-5 gap-x-2.5 gap-y-3">
      {juzs.map(({ number, status, share, startPage, surahName }) => (
        <li key={number}>
          <Link
            href={`/quran/read?page=${startPage}`}
            aria-label={`Juz ${number}, ${spoken[status]}. It starts at ${surahName}.`}
            className={cn(
              "relative isolate grid aspect-square place-items-center overflow-hidden rounded-2xl font-heading text-lg font-medium focus-visible:outline-3 focus-visible:outline-star",
              looks[status],
            )}
          >
            {status === "reading" && (
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 -z-10 bg-gold"
                style={{ height: `${share * 100}%` }}
              />
            )}
            {number}
          </Link>
        </li>
      ))}
    </ul>
  );
}
