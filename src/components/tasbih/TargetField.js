import { TextField } from "@/components/ui/TextField";
import { cn } from "@/lib/cn";
import { MOST, TARGETS } from "@/lib/tasbih";

// Choosing how many times: a few common numbers, or any other. value is text.
export function TargetField({ value, onChange, error }) {
  return (
    <div>
      <TextField
        label="How many times?"
        type="number"
        inputMode="numeric"
        min={1}
        max={MOST}
        value={value}
        error={error}
        onChange={(event) => onChange(event.target.value)}
      />
      <div className="mt-3 flex gap-2">
        {TARGETS.map((number) => (
          <button
            key={number}
            type="button"
            aria-pressed={Number(value) === number}
            onClick={() => onChange(String(number))}
            className={cn(
              "min-h-11 flex-1 rounded-full text-sm font-semibold focus-visible:outline-3 focus-visible:outline-star",
              Number(value) === number ? "bg-night text-white" : "bg-mist/60 text-night",
            )}
          >
            {number}
          </button>
        ))}
      </div>
    </div>
  );
}
