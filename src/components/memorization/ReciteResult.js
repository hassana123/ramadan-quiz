import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { getVerdict } from "@/lib/recitation";
import { splitVerse } from "@/lib/verseText";

// The verse again, with the words we didn't hear marked.
export function ReciteResult({ verse, result, onRetry, onClose }) {
  const { title, text } = getVerdict(result);
  const words = splitVerse(verse);
  const missed = words.filter((_, index) => !result[index]);
  const hasMarks = missed.length > 0 && missed.length < words.length;

  return (
    <section className="rounded-[20px] bg-page px-4.5 py-5 text-center text-ink">
      <div role="status">
        <h2 className="font-heading text-xl font-medium">{title}</h2>
        <p className="mt-1 text-[0.95rem]">{text}</p>
      </div>
      {hasMarks && (
        <>
          <p lang="ar" dir="rtl" className="mt-3 max-h-72 overflow-y-auto py-3 font-quran text-[length:calc(1.5rem*var(--quran-scale))] leading-(--quran-line) text-night">
            {words.map((word, index) => (
              <span key={index}>
                <span
                  className={cn(!result[index] && "rounded-lg bg-tint-gold px-1 inset-ring-2 inset-ring-gold")}
                >
                  {word}
                </span>{" "}
              </span>
            ))}
          </p>
          <p className="mt-2 text-sm text-muted">The marked words are the ones we didn&apos;t hear.</p>
        </>
      )}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
        <Button variant="leaf" onClick={onRetry}>
          Recite again
        </Button>
        <Button variant="link" className="text-sm text-link normal-case" onClick={onClose}>
          Close
        </Button>
      </div>
      <p className="mt-3 text-[0.8125rem] leading-5 text-muted">
        This checks words, not tajweed, and it can make mistakes.
      </p>
    </section>
  );
}
