import { cn } from "@/lib/cn";
import { HADITH_INTRO } from "@/lib/hadith";

const SECONDS_BETWEEN_WORDS = 0.09;

// Shorter hadith get bigger letters.
const getSizes = (text) =>
  text.length < 90
    ? { arabic: "text-[clamp(1.75rem,8.5vw,2.75rem)]", english: "text-[clamp(1.25rem,5.8vw,1.75rem)]" }
    : { arabic: "text-[clamp(1.5rem,7.2vw,2.25rem)]", english: "text-[clamp(1.1rem,5vw,1.5rem)]" };

// The hadith in Arabic, then in English, arriving word by word. Give it a key, so a new hadith arrives the same way.
export function HadithWords({ hadith, showsTransliteration }) {
  const { arabic, transliteration, text, source } = hadith;
  const sizes = getSizes(text);
  const words = `“${text}”`.split(" ");
  const end = { animationDelay: `${words.length * SECONDS_BETWEEN_WORDS}s` };

  return (
    <figure className="text-center">
      <p className="font-heading text-mint motion-safe:animate-appear">{HADITH_INTRO}</p>
      <p
        lang="ar"
        dir="rtl"
        className={cn("mt-3 font-arabic leading-[1.8] text-balance motion-safe:animate-appear", sizes.arabic)}
      >
        {arabic}
      </p>
      {showsTransliteration && (
        <p lang="ar-Latn" className="mt-3 leading-6.5 text-balance text-mint italic motion-safe:animate-appear">
          {transliteration}
        </p>
      )}
      <blockquote className={cn("mt-4 font-heading leading-[1.4] font-medium text-balance", sizes.english)}>
        {words.map((word, index) => (
          <span key={index}>
            <span
              className="inline-block motion-safe:animate-appear"
              style={{ animationDelay: `${index * SECONDS_BETWEEN_WORDS}s` }}
            >
              {word}
            </span>{" "}
          </span>
        ))}
      </blockquote>
      <figcaption className="mt-5 text-sm font-semibold text-star motion-safe:animate-appear" style={end}>
        {source}
      </figcaption>
    </figure>
  );
}
