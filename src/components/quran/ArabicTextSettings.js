import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { ARABIC_FONTS, ARABIC_SIZES, getArabicStyle, SAMPLE } from "@/lib/reader";

const round =
  "grid size-12 shrink-0 place-items-center rounded-full bg-night text-white transition focus-visible:outline-3 focus-visible:outline-star active:translate-y-0.5 disabled:opacity-30";

// How the Arabic of the Qur'an looks: its size and its font. Reading and memorizing share it.
export function ArabicTextSettings({ settings, onChange }) {
  const place = ARABIC_SIZES.indexOf(settings.size);
  const move = (by) => onChange({ size: ARABIC_SIZES[place + by] });

  return (
    <>
      <section>
        <h3 className="mb-3 font-medium">Arabic text size</h3>
        <div
          style={getArabicStyle(settings)}
          className="grid h-32 place-items-center overflow-hidden rounded-3xl border border-line/25 bg-white px-3"
        >
          <p
            lang="ar"
            dir="rtl"
            className="text-center font-quran text-[length:calc(1.75rem*var(--quran-scale))] leading-(--quran-line) whitespace-nowrap text-night"
          >
            {SAMPLE.split(" ").slice(0, 2).join(" ")}
          </p>
        </div>
        <div className="mt-3 flex items-center gap-4">
          <button
            type="button"
            aria-label="Smaller text"
            disabled={place === 0}
            onClick={() => move(-1)}
            className={round}
          >
            <Icon name="minus" />
          </button>
          <div className="flex-1 text-center">
            <p role="status" className="text-sm font-semibold tabular-nums">
              {settings.size}%
            </p>
            <div aria-hidden="true" className="mt-2 flex gap-1">
              {ARABIC_SIZES.map((size, index) => (
                <span
                  key={size}
                  className={cn("h-1.5 flex-1 rounded-full", index <= place ? "bg-leaf" : "bg-mist")}
                />
              ))}
            </div>
          </div>
          <button
            type="button"
            aria-label="Larger text"
            disabled={place === ARABIC_SIZES.length - 1}
            onClick={() => move(1)}
            className={round}
          >
            <Icon name="plus" />
          </button>
        </div>
      </section>
      <section>
        <h3 className="mb-3 font-medium">Arabic font</h3>
        <div role="group" aria-label="Arabic font" className="grid grid-cols-2 gap-3">
          {ARABIC_FONTS.map(({ value, text }) => (
            <button
              key={value}
              type="button"
              aria-pressed={value === settings.font}
              onClick={() => onChange({ font: value })}
              style={getArabicStyle({ font: value, size: 100 })}
              className={cn(
                "flex min-h-24 flex-col items-center justify-between overflow-hidden rounded-2xl border-2 px-2 pt-1 pb-2.5 focus-visible:outline-3 focus-visible:outline-star",
                value === settings.font ? "border-leaf bg-selected" : "border-line/25 bg-white",
              )}
            >
              <span
                lang="ar"
                dir="rtl"
                className="font-quran text-[length:calc(1.6rem*var(--quran-scale))] leading-[2] text-night"
              >
                {SAMPLE.split(" ")[2]}
              </span>
              <span className="text-xs font-semibold text-night">{text}</span>
            </button>
          ))}
        </div>
      </section>
    </>
  );
}
