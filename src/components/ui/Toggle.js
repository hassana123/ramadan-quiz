import { cn } from "@/lib/cn";

// Turns one thing on or off. <Toggle label="Daily quiz" isOn={isOn} onChange={setIsOn} />
export function Toggle({ label, isOn, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isOn}
      aria-label={label}
      onClick={() => onChange(!isOn)}
      className={cn(
        "relative h-8 w-14 shrink-0 rounded-full transition-colors before:absolute before:-inset-2 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-star",
        isOn ? "bg-leaf-dark" : "bg-line/60",
      )}
    >
      <span
        className={cn(
          "absolute top-1 left-1 size-6 rounded-full bg-white shadow transition-transform",
          isOn && "transform-[translateX(1.5rem)]",
        )}
      />
    </button>
  );
}
