import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { SelectField } from "@/components/ui/SelectField";
import { TopicOptions } from "./TopicOptions";

// Choosing a mood, subject or topic, and filling the day from it.
export function TopicPicker({ groups, value, onChange, onFill }) {
  return (
    <div className="space-y-4">
      <SelectField
        label="Topic or mood"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        <TopicOptions groups={groups} />
      </SelectField>
      <Button
        variant="leaf"
        fullWidth
        disabled={!value}
        icon={<Icon name="repeat" className="size-5" />}
        onClick={onFill}
      >
        Fill the day from this topic
      </Button>
    </div>
  );
}
