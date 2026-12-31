import { cn } from "@/lib/cn";

const MOST_BARS = 12;

// One small bar for each verse, or a single bar for a longer surah.
export function VerseProgress({ verses, position, isDone }) {
  const share = (verses.filter((verse, index) => isDone(verse, index)).length / verses.length) * 100;

  return verses.length <= MOST_BARS ? (
    <div aria-hidden="true" className="flex gap-2">
      {verses.map((verse, index) => (
        <span
          key={verse}
          className={cn(
            "h-1.5 flex-1 rounded-full",
            index === position ? "bg-star" : isDone(verse, index) ? "bg-leaf-light" : "bg-white/20",
          )}
        />
      ))}
    </div>
  ) : (
    <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-white/20">
      <div className="h-full rounded-full bg-leaf-light" style={{ width: `${share}%` }} />
    </div>
  );
}
