import { cn } from "@/lib/cn";

const LEVELS = ["Read", "Half hidden", "By heart"];

// The three steps of learning a verse. Each one hides more of it.
export function LevelSteps({ level, onChange }) {
  return (
    <div role="group" aria-label="How much to hide" className="flex gap-1.5 rounded-full bg-black/20 p-1">
      {LEVELS.map((name, index) => (
        <button
          key={name}
          type="button"
          aria-pressed={index === level}
          onClick={() => onChange(index)}
          className={cn(
            "min-h-11 min-w-0 flex-1 rounded-full text-[0.8125rem] font-semibold transition focus-visible:outline-3 focus-visible:outline-star",
            index === level ? "bg-star text-night" : "text-white",
          )}
        >
          {name}
        </button>
      ))}
    </div>
  );
}
