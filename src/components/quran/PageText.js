import { Fragment } from "react";
import { cn } from "@/lib/cn";
import { getArabicStyle, toArabicDigits } from "@/lib/reader";
import { Icon } from "@/components/ui/Icon";
import { VerseNotes } from "./VerseNotes";

const verseLook = "font-quran text-[length:calc(1.75rem*var(--quran-scale))] leading-(--quran-line)";
const LARGEST_JUSTIFIED = 115; // above this, full lines would leave wide gaps between words

// One verse of Arabic. Tapping it opens what someone can do with it.
function Verse({ surah, verse, marks }) {
  const { number, arabic } = verse;
  const id = `${surah.number}:${number}`;
  const open = () => marks.onOpen({ surah, verse: number, meaning: verse.meaning, notes: verse.notes });
  return (
    <span
      id={`verse-${id}`}
      role="button"
      tabIndex={0}
      onClick={open}
      onKeyDown={(event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        open();
      }}
      className={cn(
        "cursor-pointer scroll-my-40 rounded-xl [-webkit-box-decoration-break:clone] box-decoration-clone transition-colors duration-500 focus-visible:outline-3 focus-visible:outline-star",
        marks.current === id && "bg-star/30",
      )}
    >
      {arabic}
      <VerseEnd verse={number} />
      {marks.isSaved(id) && (
        <Icon name="bookmark" filled className="mr-1 inline size-4 align-middle text-(--sign)" />
      )}
    </span>
  );
}

// The numbered sign at the end of a verse. Always in one font, as not every font draws it well.
function VerseEnd({ verse }) {
  return <span className="font-[family-name:var(--font-amiri-quran)] leading-none text-(--sign)">{`\u00A0\u06DD${toArabicDigits(verse)}`}</span>;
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
        <p lang="ar" dir="rtl" className="mt-3 font-quran text-[length:calc(1.5rem*var(--quran-scale))] leading-(--quran-line)">
          {basmala}
        </p>
      )}
    </header>
  );
}

function ArabicVerses({ surah, verses, marks, isJustified }) {
  return (
    <p lang="ar" dir="rtl" className={cn(verseLook, isJustified && "text-justify")}>
      {verses.map((verse) => (
        <Fragment key={verse.number}>
          <Verse surah={surah} verse={verse} marks={marks} />{" "}
        </Fragment>
      ))}
    </p>
  );
}

function VersesWithMeaning({ surah, verses, marks }) {
  return (
    <ol>
      {verses.map((verse) => (
        <li key={verse.number} className="border-b border-(--frame) py-4 last:border-0">
          <p lang="ar" dir="rtl" className={verseLook}>
            <Verse surah={surah} verse={verse} marks={marks} />
          </p>
          <p className="mt-2 leading-6 opacity-85">
            {verse.number}. {verse.meaning}
          </p>
          {verse.notes && <VerseNotes notes={verse.notes} />}
        </li>
      ))}
    </ol>
  );
}

// One page, in a double frame like a printed Qur'an.
// sections: from getPageSections. texts: { 112: [verses] }
// marks: { current: "2:255" or null, isSaved(id), onOpen(verse) }
export function PageText({ sections, texts, settings, marks }) {
  const Verses = settings.view === "meaning" ? VersesWithMeaning : ArabicVerses;

  return (
    <article style={getArabicStyle(settings)} className="rounded-3xl border-2 border-(--frame) p-1">
      <div className="space-y-8 rounded-[19px] border border-(--frame) px-2.5 pt-3 pb-5">
      {sections.map(({ surah, from, to }) => {
        const verses = texts[surah.number]
          .slice(from - 1, to)
          .map((verse, index) => ({ ...verse, number: from + index }));
        return (
          <section key={surah.number} id={`surah-${surah.number}`} aria-label={surah.name} className="scroll-mt-4">
            {from === 1 && <SurahHeading surah={surah} basmala={verses[0].basmala} />}
            <Verses surah={surah} verses={verses} marks={marks} isJustified={settings.size <= LARGEST_JUSTIFIED} />
          </section>
        );
      })}
      </div>
    </article>
  );
}
