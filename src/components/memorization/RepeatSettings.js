import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { SheetTitle } from "@/components/ui/SheetTitle";
import { Stepper } from "@/components/ui/Stepper";
import { Switch } from "@/components/ui/Switch";
import { AUTO_PLAY, DEFAULT_REPEAT, MOST_TIMES, PAUSES, SPEEDS } from "@/lib/repeat";

const modes = [
  { value: "count", text: "Set number" },
  { value: "always", text: "Until I stop" },
];

function Setting({ title, hint, children }) {
  return (
    <section>
      <h3 className="font-medium">{title}</h3>
      {hint && <p className="mt-0.5 text-sm text-muted">{hint}</p>}
      <div className="mt-3 space-y-4">{children}</div>
    </section>
  );
}

export function RepeatSettings({ isOpen, onClose, settings, onChange }) {
  const { times, pause, speed, autoPlay } = settings;

  return (
    <Dialog isOpen={isOpen} onClose={onClose} label="Repeat settings" place="sheet">
      <div className="space-y-6 px-4 pt-5 pb-8">
        <SheetTitle onClose={onClose}>Repeat settings</SheetTitle>
        <Setting title="Start a verse">
          <Switch
            label="Start a verse"
            tone="page"
            options={AUTO_PLAY}
            value={autoPlay}
            onChange={(next) => onChange({ autoPlay: next })}
          />
        </Setting>
        <Setting title="Play each verse">
          <Switch
            label="Play each verse"
            tone="page"
            options={modes}
            value={times === 0 ? "always" : "count"}
            onChange={(mode) => onChange({ times: mode === "always" ? 0 : DEFAULT_REPEAT.times })}
          />
          {times > 0 && (
            <Stepper
              value={times}
              max={MOST_TIMES}
              unit="time"
              units="times"
              onChange={(next) => onChange({ times: next })}
            />
          )}
        </Setting>
        <Setting title="Pause in between" hint="My turn leaves you time to say the verse aloud.">
          <Switch
            label="Pause in between"
            tone="page"
            options={PAUSES}
            value={pause}
            onChange={(next) => onChange({ pause: next })}
          />
        </Setting>
        <Setting title="Speed">
          <Switch
            label="Speed"
            tone="page"
            options={SPEEDS}
            value={speed}
            onChange={(next) => onChange({ speed: next })}
          />
        </Setting>
        <Button variant="dark" fullWidth onClick={onClose}>
          Done
        </Button>
      </div>
    </Dialog>
  );
}
