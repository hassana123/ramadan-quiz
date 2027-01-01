import { SettingsSheet } from "@/components/ui/SettingsSheet";
import { Switch } from "@/components/ui/Switch";
import { PAPERS, VIEWS } from "@/lib/reader";
import { ArabicTextSettings } from "./ArabicTextSettings";

export function ReaderSettings({ isOpen, onClose, settings, onChange }) {
  return (
    <SettingsSheet title="Reading settings" isOpen={isOpen} onClose={onClose}>
      <ArabicTextSettings settings={settings} onChange={onChange} />
      <section>
        <h3 className="mb-3 font-medium">Paper</h3>
        <Switch
          label="Paper"
          tone="page"
          options={PAPERS}
          value={settings.paper}
          onChange={(paper) => onChange({ paper })}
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
    </SettingsSheet>
  );
}
