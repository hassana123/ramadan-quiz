import { Icon } from "@/components/ui/Icon";
import { SelectField } from "@/components/ui/SelectField";
import { SettingsSheet } from "@/components/ui/SettingsSheet";
import { Switch } from "@/components/ui/Switch";
import { ASR_TIMES, formatTime, METHODS, MOST_MINUTES, TIMES } from "@/lib/prayerTimes";

const round =
  "grid size-11 shrink-0 place-items-center rounded-full border border-night/50 text-night focus-visible:outline-3 focus-visible:outline-star disabled:opacity-30";

function getChange(minutes) {
  if (minutes === 0) return "No change";
  return `${Math.abs(minutes)} min ${minutes > 0 ? "later" : "earlier"}`;
}

export function PrayerSettings({ isOpen, onClose, settings, onChange, times, place }) {
  const { method, asr, adjust } = settings;
  const move = (id, minutes) => onChange({ adjust: { ...adjust, [id]: minutes } });

  return (
    <SettingsSheet title="Match your mosque" isOpen={isOpen} onClose={onClose}>
      <SelectField label="How times are worked out" value={method} onChange={(event) => onChange({ method: event.target.value })}>
        {METHODS.map(({ value, text }) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </SelectField>
      <section>
        <h3 className="mb-3 font-heading font-medium">Asr begins</h3>
        <Switch label="Asr begins" tone="page" options={ASR_TIMES} value={asr} onChange={(next) => onChange({ asr: next })} />
      </section>
      <section>
        <h3 className="font-heading font-medium">Move a prayer by a few minutes</h3>
        <ul className="mt-2">
          {TIMES.filter(({ isPrayer }) => isPrayer).map(({ id, name }) => {
            const minutes = adjust[id] ?? 0;
            return (
              <li key={id} className="flex items-center gap-2 border-b border-line/20 py-2 last:border-0">
                <p className="min-w-0 flex-1">
                  <strong className="font-medium">{name}</strong>{" "}
                  <span className="tabular-nums">{formatTime(times[id], place)}</span>
                  <span role="status" className="block text-xs text-muted">
                    {getChange(minutes)}
                  </span>
                </p>
                <button
                  type="button"
                  aria-label={`${name} one minute earlier`}
                  disabled={minutes <= -MOST_MINUTES}
                  onClick={() => move(id, minutes - 1)}
                  className={round}
                >
                  <Icon name="minus" className="size-5" />
                </button>
                <button
                  type="button"
                  aria-label={`${name} one minute later`}
                  disabled={minutes >= MOST_MINUTES}
                  onClick={() => move(id, minutes + 1)}
                  className={round}
                >
                  <Icon name="plus" className="size-5" />
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </SettingsSheet>
  );
}
