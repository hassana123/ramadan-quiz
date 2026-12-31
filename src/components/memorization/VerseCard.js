import { VerseNotes } from "@/components/quran/VerseNotes";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { countShown, splitTransliteration, splitVerse } from "@/lib/verseText";

function Transliteration({ html, share }) {
  const words = splitTransliteration(html);
  const shown = Math.floor(words.length * share);
  return (
    <p className="mt-5 leading-6.5 text-night">
      {words.slice(0, shown).map((word, index) => (
        <span key={index}>
          {word.map(({ text, isHeavy, isLight }, part) => (
            <span key={part} className={cn(isHeavy && "underline", isLight && "opacity-55")}>
              {text}
            </span>
          ))}{" "}
        </span>
      ))}
      {shown < words.length && "…"}
    </p>
  );
}

// level: how much is hidden. 0 = nothing, 1 = the second half, 2 = everything.
export function VerseCard({ verse, level, isRevealed, onToggleReveal }) {
  const { basmala, arabic, transliteration, meaning, notes } = verse;
  const words = splitVerse(arabic);
  const shown = isRevealed ? words.length : countShown(words.length, level);
  const hidden = words.length - shown;

  return (
    <section
      aria-label="Verse"
      className="flex flex-col items-center rounded-[28px] bg-page px-5.5 pt-5 pb-5.5 text-center text-ink shadow-[0_7px_0_var(--color-mist)]"
    >
      <div className="flex min-h-11 w-full items-center justify-between gap-3 text-sm font-medium text-ink/75">
        <span>{level === 0 ? "Read and listen" : "Say the hidden words"}</span>
        {level > 0 && (
          <button
            type="button"
            onClick={onToggleReveal}
            className="flex min-h-11 items-center gap-2 rounded-full bg-mist/60 px-3.5 text-night focus-visible:outline-3 focus-visible:outline-star"
          >
            <Icon name="eye" className="size-5" />
            {isRevealed ? "Hide" : "Reveal"}
          </button>
        )}
      </div>

      {basmala && (
        <p lang="ar" dir="rtl" className="mt-4 font-quran text-xl leading-[2] text-muted">
          {basmala}
        </p>
      )}
      <p
        lang="ar"
        dir="rtl"
        className={cn(
          "font-quran leading-[2.3] text-night",
          words.length > 30 ? "text-2xl" : "text-[clamp(1.6rem,8.5vw,2.2rem)]",
        )}
      >
        {words.slice(0, shown).join(" ")}{" "}
        {hidden > 0 && (
          <span aria-hidden="true">
            {words.slice(shown).map((word, index) => (
              <span key={index}>
                <span className="inline-block h-[1.4em] overflow-hidden rounded-xl border-2 border-dashed border-leaf bg-mist align-middle leading-none text-transparent select-none">
                  {word}
                </span>{" "}
              </span>
            ))}
          </span>
        )}
      </p>
      {hidden > 0 && (
        <p className="sr-only">
          {hidden} hidden {hidden === 1 ? "word" : "words"}
        </p>
      )}

      <Transliteration html={transliteration} share={shown / words.length} />
      <p className="mt-1.5 text-[0.95rem] leading-6 text-ink/75">{meaning}</p>
      {notes && <VerseNotes notes={notes} />}
    </section>
  );
}
