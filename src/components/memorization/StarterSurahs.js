import Link from "next/link";
import { GOOD_TO_START } from "@/lib/memorization";
import { getSurah } from "@/lib/quran";

// Short surahs to begin with. Tapping one adds it and opens its first verse.
export function StarterSurahs({ onAdd }) {
  return (
    <ul className="mt-3 grid grid-cols-2 gap-3">
      {GOOD_TO_START.map(getSurah).map(({ number, name, arabic, verses }) => (
        <li key={number}>
          <Link
            href={`/memorization/session?surah=${number}`}
            onClick={() => onAdd(number)}
            className="block rounded-3xl border border-line/15 bg-white px-4 py-3.5 shadow-[0_6px_18px_rgb(11_58_27/0.07)] transition focus-visible:outline-3 focus-visible:outline-star active:scale-[0.97]"
          >
            <span lang="ar" dir="rtl" className="block text-right font-arabic text-2xl leading-10 text-night">
              {arabic}
            </span>
            <span className="mt-1 block truncate font-medium">{name}</span>
            <span className="block text-sm text-muted">{verses} verses</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
