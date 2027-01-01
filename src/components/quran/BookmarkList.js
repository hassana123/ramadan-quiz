import Link from "next/link";
import { Icon } from "@/components/ui/Icon";

// Saved verses. Tapping one opens its page at that verse.
export function BookmarkList({ bookmarks, onRemove }) {
  if (bookmarks.length === 0) {
    return (
      <p className="rounded-3xl bg-mist/50 px-5 py-8 text-center leading-6 text-balance">
        No saved verses yet. Tap any verse while you read, then tap Save.
      </p>
    );
  }
  return (
    <ul>
      {bookmarks.map(({ id, surah, verse, page }) => (
        <li key={id} className="flex items-center border-b border-line/20">
          <Link
            href={`/quran/read?page=${page}&surah=${surah.number}&verse=${verse}`}
            className="flex min-h-18 min-w-0 flex-1 items-center gap-3.5 py-2 focus-visible:outline-3 focus-visible:outline-star"
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-tint-gold text-coffee-light">
              <Icon name="bookmark" filled className="size-4.5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-medium">{surah.name}</span>
              <span className="text-sm text-muted">
                Verse {verse} · Page {page}
              </span>
            </span>
            <span lang="ar" dir="rtl" className="font-arabic text-[1.375rem] leading-9 text-night">
              {surah.arabic}
            </span>
          </Link>
          <button
            type="button"
            aria-label={`Remove ${surah.name} ${verse}`}
            onClick={() => onRemove(id)}
            className="ml-2 grid size-11 shrink-0 place-items-center rounded-full text-muted focus-visible:outline-3 focus-visible:outline-star"
          >
            <Icon name="cross" className="size-5" />
          </button>
        </li>
      ))}
    </ul>
  );
}
