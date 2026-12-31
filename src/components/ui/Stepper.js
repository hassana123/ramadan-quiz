import { Icon } from "./Icon";

const button =
  "grid size-12 shrink-0 place-items-center rounded-full border border-night/60 text-night focus-visible:outline-3 focus-visible:outline-star disabled:opacity-30";

// A number with − and + buttons. unit and units name it: "page" and "pages".
export function Stepper({ value, onChange, min = 1, max, unit, units }) {
  return (
    <div className="flex items-center justify-between px-1">
      <button
        type="button"
        aria-label={`One ${unit} less`}
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
        className={button}
      >
        <Icon name="minus" />
      </button>
      <p role="status">
        <strong className="text-4xl text-night tabular-nums">{value}</strong>{" "}
        {value === 1 ? unit : units}
      </p>
      <button
        type="button"
        aria-label={`One ${unit} more`}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        className={button}
      >
        <Icon name="plus" />
      </button>
    </div>
  );
}
