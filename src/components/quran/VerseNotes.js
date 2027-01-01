// The translator's notes. They must stay with the meaning, see public/quran-text/LICENSE.txt.
export function VerseNotes({ notes }) {
  return (
    <details className="w-full text-sm opacity-80">
      <summary className="mx-auto w-fit cursor-pointer py-2.5 underline underline-offset-4">Notes</summary>
      <p className="max-h-60 overflow-y-auto text-left leading-5.5 whitespace-pre-line">{notes}</p>
    </details>
  );
}
