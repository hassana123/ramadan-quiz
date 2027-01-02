import { Icon } from "@/components/ui/Icon";

const round = "grid size-11 shrink-0 place-items-center rounded-full focus-visible:outline-3 focus-visible:outline-star";

const notes = { loading: "Loading...", paused: "Paused", failed: "No sound. Check your internet." };

// The player at the bottom of the page while someone listens.
// onOpenSettings: for the reciter, speed and more.
export function ListenBar({ listening, onOpenSettings }) {
  const { verse, status, reciter, toggle, next, back, stop } = listening;
  const isOn = status === "playing" || status === "loading";
  return (
    <section
      aria-label="Recitation"
      className="mb-3 flex items-center gap-0.5 rounded-full bg-hadith py-1.5 pr-1 pl-2 text-white shadow-[0_8px_20px_rgb(2_39_14/0.3)] motion-safe:animate-pop"
    >
      <button
        type="button"
        aria-label={isOn ? "Pause" : "Play"}
        onClick={toggle}
        className={`${round} bg-star text-night`}
      >
        <Icon name={isOn ? "pause" : "play"} filled={!isOn} />
      </button>
      <button
        type="button"
        onClick={onOpenSettings}
        className="min-h-11 min-w-0 flex-1 rounded-xl pl-2.5 text-left leading-5 focus-visible:outline-3 focus-visible:outline-star"
      >
        <span className="block truncate text-sm font-semibold">
          {verse.surah.name} {verse.verse}
        </span>
        <span role="status" className="flex items-center gap-0.5 text-xs text-mint">
          <span className="truncate">{notes[status] ?? reciter.text}</span>
          <Icon name="down" className="size-3.5 shrink-0" />
        </span>
        <span className="sr-only">Change the reciter, speed and more</span>
      </button>
      <button type="button" aria-label="Verse before" onClick={back} className={round}>
        <Icon name="left" className="size-5" />
      </button>
      <button type="button" aria-label="Next verse" onClick={next} className={round}>
        <Icon name="right" className="size-5" />
      </button>
      <button type="button" aria-label="Stop listening" onClick={stop} className={round}>
        <Icon name="cross" className="size-5" />
      </button>
    </section>
  );
}
