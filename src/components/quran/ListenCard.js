"use client";

import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { DEFAULT_LISTENING, getReciter } from "@/lib/listening";
import { getSurah } from "@/lib/quran";
import { getVersePage } from "@/lib/reader";
import { STORAGE_KEYS } from "@/lib/storageKeys";

const START = { surah: 1, verse: 1 };

// Starts the recitation where someone stopped listening. The page opens along with it.
export function ListenCard() {
  const [{ surah, verse }] = useLocalStorage(STORAGE_KEYS.lastHeard, START);
  const [{ reciter }] = useLocalStorage(STORAGE_KEYS.listening, DEFAULT_LISTENING);

  return (
    <Link
      href={`/quran/read?page=${getVersePage(surah, verse)}&surah=${surah}&verse=${verse}&listen=1`}
      className="flex min-h-18 items-center gap-3.5 rounded-3xl bg-mist/60 px-4 py-3 text-night focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-star"
    >
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-star shadow-[0_3px_0_var(--color-coin-dark)]">
        <Icon name="play" filled className="size-5.5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-heading font-medium">Listen to the Qur&apos;an</span>
        <span className="block truncate text-sm text-ink/75">
          {getSurah(surah).name} {verse} · {getReciter(reciter).text}
        </span>
      </span>
      <Icon name="right" className="size-5 shrink-0" />
    </Link>
  );
}
