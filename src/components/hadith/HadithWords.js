import { cn } from "@/lib/cn";
import { HADITH_INTRO } from "@/lib/hadith";

const SECONDS_BETWEEN_WORDS = 0.09;

// Shorter hadith get bigger letters.
const getSize = (text) =>
  text.length < 70 ? "text-[clamp(1.75rem,8.5vw,2.75rem)]" : "text-[clamp(1.4rem,6.6vw,2.1rem)]";

// The hadith, arriving word by word. Give it a key, so a new hadith arrives the same way.
export function HadithWords({ hadith: { text, source } }) {
  const words = `“${text}”`.split(" ");
  const end = { animationDelay: `${words.length * SECONDS_BETWEEN_WORDS}s` };

  return (
    <figure className="text-center">
      <p className="font-heading text-mint motion-safe:animate-appear">{HADITH_INTRO}</p>
      <blockquote
        className={cn("mt-4 font-heading leading-[1.4] font-medium text-balance", getSize(text))}
      >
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
