import { Dialog } from "@/components/ui/Dialog";
import { Icon } from "@/components/ui/Icon";
import { SheetTitle } from "@/components/ui/SheetTitle";

// The hadith someone kept. Tap one to read it on the quiet page.
export function SavedHadith({ isOpen, onClose, saved, onOpen }) {
  return (
    <Dialog isOpen={isOpen} onClose={onClose} label="Saved hadith" place="sheet">
      <div className="min-h-72 px-5 pt-6 pb-8">
        <SheetTitle onClose={onClose}>Saved hadith</SheetTitle>
        {saved.length === 0 && (
          <p className="mt-3 text-sm leading-6 text-muted">
            Nothing here yet. Tap Save under a hadith you want to come back to.
          </p>
        )}
        <ul className="mt-4 space-y-3">
          {saved.map(({ id, arabic, text, source }) => (
            <li key={id}>
              <button
                type="button"
                onClick={() => onOpen(id)}
                className="flex w-full items-center gap-3 rounded-[20px] border border-line/20 bg-white p-4 text-left focus-visible:outline-3 focus-visible:outline-star"
              >
                <span className="min-w-0 flex-1">
                  <span lang="ar" dir="rtl" className="mb-1 block font-arabic text-lg leading-8">
                    {arabic}
                  </span>
                  <span className="block font-heading text-sm leading-6">“{text}”</span>
                  <span className="mt-1 block text-[0.8125rem] text-muted">{source}</span>
                </span>
                <Icon name="right" className="size-5 shrink-0 text-muted" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </Dialog>
  );
}
