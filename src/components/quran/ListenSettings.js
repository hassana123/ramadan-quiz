import { Icon } from "@/components/ui/Icon";
import { SettingsSheet } from "@/components/ui/SettingsSheet";
import { Switch } from "@/components/ui/Switch";
import { ENDINGS, RECITERS, SLEEP_TIMES, SPEEDS } from "@/lib/listening";

function Setting({ title, ...choices }) {
  return (
    <section>
      <h3 className="mb-3 font-medium">{title}</h3>
      <Switch label={title} tone="page" className="[&>button]:px-1" {...choices} />
    </section>
  );
}

// listening: from useListening
export function ListenSettings({ isOpen, onClose, listening }) {
  const { settings, change, sleepMinutes, setSleep } = listening;
  return (
    <SettingsSheet title="Listening" isOpen={isOpen} onClose={onClose}>
      <section>
        <h3 className="mb-3 font-medium">Reciter</h3>
        <div role="group" aria-label="Reciter" className="grid grid-cols-2 gap-2.5">
          {RECITERS.map(({ value, name, text }) => {
            const isChosen = value === listening.reciter.value;
            return (
              <button
                key={value}
                type="button"
                aria-pressed={isChosen}
                aria-label={name}
                onClick={() => change({ reciter: value })}
                className={`flex min-h-13 items-center justify-between gap-1 rounded-2xl border-2 px-3.5 text-left text-sm font-semibold text-night focus-visible:outline-3 focus-visible:outline-star ${isChosen ? "border-leaf bg-selected" : "border-line/25 bg-white"}`}
              >
                {text}
                {isChosen && <Icon name="check" className="size-4.5 shrink-0 text-leaf-dark [stroke-width:3]" />}
              </button>
            );
          })}
        </div>
      </section>
      <Setting title="Speed" options={SPEEDS} value={settings.speed} onChange={(speed) => change({ speed })} />
      <Setting
        title="When the surah ends"
        options={ENDINGS}
        value={settings.ending}
        onChange={(ending) => change({ ending })}
      />
      <Setting title="Stop by itself after" options={SLEEP_TIMES} value={sleepMinutes} onChange={setSleep} />
    </SettingsSheet>
  );
}
