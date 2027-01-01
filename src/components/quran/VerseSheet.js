import { Dialog } from "@/components/ui/Dialog";
import { Icon } from "@/components/ui/Icon";
import { SheetTitle } from "@/components/ui/SheetTitle";
import { VerseNotes } from "./VerseNotes";

const choice =
  "flex min-h-14 flex-1 items-center justify-center gap-2 rounded-3xl px-3 font-heading font-medium focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-star";

// What someone can do with the verse they tapped. verse: { surah, verse, meaning, notes } or null
export function VerseSheet({ verse, isSaved, onSave, onListen, onClose }) {
  return (
    <Dialog isOpen={Boolean(verse)} onClose={onClose} label="Verse" place="sheet">
      {verse && (
        <div className="px-4 pt-5 pb-8">
          <SheetTitle onClose={onClose}>
            {verse.surah.name} {verse.surah.number}:{verse.verse}
          </SheetTitle>
          <div className="mt-4 flex gap-3">
            <button type="button" onClick={onListen} className={`${choice} bg-night text-white`}>
              <Icon name="play" filled className="size-5" />
              Listen
            </button>
            <button
              type="button"
              aria-pressed={isSaved}
              onClick={onSave}
              className={`${choice} ${isSaved ? "bg-tint-gold" : "border border-line"}`}
            >
              <Icon name="bookmark" filled={isSaved} className="size-5" />
              {isSaved ? "Saved" : "Save"}
            </button>
          </div>
          <p className="mt-5 leading-6.5">{verse.meaning}</p>
          {verse.notes && <VerseNotes notes={verse.notes} />}
        </div>
      )}
    </Dialog>
  );
}
