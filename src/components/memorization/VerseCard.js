"use client";

import { useState } from "react";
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
// Tapping a hidden word shows just that one.
export function VerseCard({ verse, level, isRevealed, onToggleReveal }) {
  const { basmala, arabic, transliteration, meaning, notes } = verse;
  const words = splitVerse(arabic);
  const shown = isRevealed ? words.length : countShown(words.length, level);
  const [peeked, setPeeked] = useState([]); // the hidden words someone has looked at
  const hidden = words.length - shown - (isRevealed ? 0 : peeked.length);

  return (
    <section
      aria-label="Verse"
      className="flex flex-col items-center rounded-[28px] bg-page px-5 pt-3 pb-5 text-center text-ink shadow-[0_7px_0_var(--color-mist),0_22px_40px_rgb(0_0_0/0.3)] motion-safe:animate-flip"
    >
      <div className="flex min-h-11 w-full items-center justify-between gap-3 text-left text-sm font-medium text-ink/75">
        <span>{level === 0 ? "Read and listen" : "Say the hidden words. Tap one to check."}</span>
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
        <p lang="ar" dir="rtl" className="mt-4 font-quran text-[length:calc(1.25rem*var(--quran-scale))] leading-(--quran-line) text-muted">
          {basmala}
        </p>
      )}
      <p
        lang="ar"
        dir="rtl"
        className={cn(
          "font-quran leading-(--quran-line) text-night",
          words.length > 30
            ? "text-[length:calc(1.5rem*var(--quran-scale))]"
            : "text-[length:calc(clamp(1.6rem,8.5vw,2.2rem)*var(--quran-scale))]",
        )}
      >
        {words.slice(0, shown).join(" ")}{" "}
        {words.slice(shown).map((word, index) => (
          <span key={index}>
            {peeked.includes(index) ? (
              <span className="inline-block text-leaf-dark motion-safe:animate-pop">{word}</span>
            ) : (
              <button
                type="button"
                aria-label={`Show hidden word ${index + 1}`}
                onClick={() => setPeeked((old) => [...old, index])}
                className="inline-block h-[1.4em] min-w-11 cursor-pointer overflow-hidden rounded-xl bg-linear-to-b from-mist to-[#bcd9d2] align-middle leading-none text-transparent shadow-[0_3px_0_#a3c7be,inset_0_1px_0_white] transition select-none focus-visible:outline-3 focus-visible:outline-star active:translate-y-0.5"
              >
                {word}
              </button>
            )}{" "}
          </span>
        ))}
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
