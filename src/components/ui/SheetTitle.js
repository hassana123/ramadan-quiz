import { Icon } from "./Icon";

// The title and close button at the top of a bottom sheet.
export function SheetTitle({ children, onClose }) {
  return (
    <div className="flex items-center justify-between">
      <h2 className="font-heading text-[1.375rem] font-medium">{children}</h2>
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="-mr-2 grid size-11 place-items-center rounded-full focus-visible:outline-3 focus-visible:outline-star"
      >
        <Icon name="cross" />
      </button>
    </div>
  );
}
