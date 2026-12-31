import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { SheetTitle } from "@/components/ui/SheetTitle";
import { Switch } from "@/components/ui/Switch";
import { TEXT_SIZES, VIEWS } from "@/lib/reader";

export function ReaderSettings({ isOpen, onClose, settings, onChange }) {
  return (
    <Dialog isOpen={isOpen} onClose={onClose} label="Reading settings" place="sheet">
      <div className="space-y-6 px-4 pt-5 pb-8">
        <SheetTitle onClose={onClose}>Reading settings</SheetTitle>
        <section>
          <h3 className="mb-3 font-medium">Text size</h3>
          <Switch
            label="Text size"
            tone="page"
            options={TEXT_SIZES}
            value={settings.size}
            onChange={(size) => onChange({ size })}
          />
        </section>
        <section>
          <h3 className="mb-3 font-medium">Show</h3>
          <Switch
            label="Show"
            tone="page"
            options={VIEWS}
            value={settings.view}
            onChange={(view) => onChange({ view })}
          />
        </section>
        <Button variant="dark" fullWidth onClick={onClose}>
          Done
        </Button>
      </div>
    </Dialog>
  );
}
