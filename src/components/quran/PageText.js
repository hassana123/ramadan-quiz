import { cn } from "@/lib/cn";
import { toArabicDigits } from "@/lib/reader";
import { VerseNotes } from "./VerseNotes";

const sizes = {
  small: "text-[1.4rem]",
  medium: "text-[1.75rem]",
  large: "text-[2.2rem]",
};

// The numbered sign at the end of a verse.
function VerseEnd({ verse }) {
  return <span className="text-leaf-dark">{`\u00A0\u06DD${toArabicDigits(verse)}`}</span>;
}

function SurahHeading({ surah, basmala }) {
  return (
    <header className="mb-4 text-center">
      <div className="rounded-[20px] bg-hadith px-4 py-3 text-white">
        <h2 className="flex items-center justify-between gap-4">
          <span className="font-heading font-medium">{surah.name}</span>
          <span lang="ar" dir="rtl" className="font-arabic text-2xl leading-10">
            {surah.arabic}
          </span>
        </h2>
      </div>
      {basmala && (
        <p lang="ar" dir="rtl" className="mt-3 font-quran text-2xl leading-[2] text-night">
          {basmala}
        </p>
      )}
    </header>
  );
}

function ArabicVerses({ verses, className }) {
  return (
    <p lang="ar" dir="rtl" className={cn("text-justify font-quran leading-[2.3] text-night", className)}>
      {verses.map(({ number, arabic }) => (
        <span key={number}>
          {arabic}
          <VerseEnd verse={number} />{" "}
        </span>
      ))}
    </p>
  );
}

function VersesWithMeaning({ verses, className }) {
  return (
    <ol>
      {verses.map(({ number, arabic, meaning, notes }) => (
        <li key={number} className="border-b border-line/20 py-4 last:border-0">
          <p lang="ar" dir="rtl" className={cn("font-quran leading-[2.3] text-night", className)}>
            {arabic}
            <VerseEnd verse={number} />
          </p>
          <p className="mt-2 leading-6 text-ink/80">
            <span className="text-muted">{number}.</span> {meaning}
          </p>
          {notes && <VerseNotes notes={notes} />}
        </li>
      ))}
    </ol>
  );
}

// sections: from getPageSections. texts: { 112: [verses] }
export function PageText({ sections, texts, settings }) {
  const Verses = settings.view === "meaning" ? VersesWithMeaning : ArabicVerses;

  return (
    <article className="space-y-8">
      {sections.map(({ surah, from, to }) => {
        const verses = texts[surah.number]
          .slice(from - 1, to)
          .map((verse, index) => ({ ...verse, number: from + index }));
        return (
          <section key={surah.number} id={`surah-${surah.number}`} aria-label={surah.name} className="scroll-mt-4">
            {from === 1 && <SurahHeading surah={surah} basmala={verses[0].basmala} />}
            <Verses verses={verses} className={sizes[settings.size]} />
          </section>
        );
      })}
    </article>
  );
}
