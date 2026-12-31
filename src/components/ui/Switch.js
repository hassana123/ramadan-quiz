import { cn } from "@/lib/cn";

const tones = {
  night: { box: "bg-white/14", on: "bg-white text-night", off: "text-white" },
  page: { box: "bg-mist/60", on: "bg-night text-white", off: "text-night" },
};

// Two or more choices side by side.
// <Switch label="Period" options={[{ value: "week", text: "This week" }]} value={period} onChange={setPeriod} />
export function Switch({ label, options, value, onChange, tone = "night", className }) {
  const look = tones[tone];
  return (
    <div role="group" aria-label={label} className={cn("flex rounded-full p-1", look.box, className)}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={cn(
            "min-h-11 flex-1 rounded-full px-4 text-sm font-semibold transition focus-visible:outline-3 focus-visible:outline-star",
            option.value === value ? look.on : look.off,
          )}
        >
          {option.text}
        </button>
      ))}
    </div>
  );
}
