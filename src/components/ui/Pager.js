import { Icon } from "./Icon";

const button =
  "grid size-11 shrink-0 place-items-center rounded-full border border-white/35 focus-visible:outline-3 focus-visible:outline-star disabled:opacity-30";

// Previous and next, with a list in the middle for jumping anywhere.
// <Pager unit="page" text="Page 5 of 604" options={["Page 1", ...]} position={4} onMove={goTo} />
export function Pager({ unit, text, options, position, onMove }) {
  return (
    <nav aria-label={`Choose a ${unit}`} className="flex items-center justify-between gap-3 text-white">
      <button
        type="button"
        aria-label={`Previous ${unit}`}
        disabled={position === 0}
        onClick={() => onMove(position - 1)}
        className={button}
      >
        <Icon name="left" className="size-5" />
      </button>
      <span className="relative flex min-h-11 items-center gap-1.5 rounded-full px-4 font-heading text-sm has-focus-visible:outline-3 has-focus-visible:outline-star">
        <span aria-hidden="true">{text}</span>
        <Icon name="down" className="size-4" />
        <select
          aria-label={`Go to ${unit}`}
          value={position}
          onChange={(event) => onMove(Number(event.target.value))}
          className="absolute inset-0 size-full cursor-pointer text-ink opacity-0"
        >
          {options.map((option, index) => (
            <option key={option} value={index}>
              {option}
            </option>
          ))}
        </select>
      </span>
      <button
        type="button"
        aria-label={`Next ${unit}`}
        disabled={position === options.length - 1}
        onClick={() => onMove(position + 1)}
        className={button}
      >
        <Icon name="right" className="size-5" />
      </button>
    </nav>
  );
}
