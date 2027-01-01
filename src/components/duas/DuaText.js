import { Sources } from "@/components/quran/Sources";
import { VerseNotes } from "@/components/quran/VerseNotes";
import { cn } from "@/lib/cn";

// Longer duas get smaller letters.
function getSize(text) {
  if (text.length > 420) return "text-[1.4rem]";
  return text.length > 170 ? "text-[1.6rem]" : "text-[clamp(1.75rem,8.5vw,2.25rem)]";
}

export function DuaText({ dua, isSmall = false }) {
  const { title, arabic, transliteration, meaning, source, how, quran, notes } = dua;
  return (
    <div className="text-center">
      <h2 className={cn("font-heading font-medium", isSmall ? "text-base" : "text-lg text-star")}>{title}</h2>
      {how && <p className="mt-2 text-sm leading-5.5 text-balance">{how}</p>}
      <p
        lang="ar"
        dir="rtl"
        className={cn("mt-3 text-balance", quran ? "font-quran leading-[2.1]" : "font-arabic leading-[1.9]", isSmall ? "text-2xl" : getSize(arabic))}
      >
        {arabic}
      </p>
      <p lang="ar-Latn" className={cn("mt-3 leading-6.5 text-balance italic", isSmall ? "text-sm text-muted" : "text-mint")}>
        {transliteration}
      </p>
      <p className={cn("mt-3 text-balance", isSmall ? "text-sm leading-6" : "leading-7")}>{meaning}</p>
      {notes && <VerseNotes notes={notes} />}
      <p className={cn("mt-3 text-sm font-semibold", isSmall ? "text-leaf-dark" : "text-star")}>{source}</p>
      {quran && (
        <div className="mt-4">
          <Sources hasAudio={false} />
        </div>
      )}
    </div>
  );
}
