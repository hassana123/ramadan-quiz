import { Icon } from "./Icon";

// A round button with its name underneath, for a quiet row of choices on a dark screen.
export function RoundAction({ icon, isFilled = false, children, ...props }) {
  return (
    <button
      type="button"
      className="group flex min-w-20 flex-col items-center gap-2 text-sm font-medium focus-visible:outline-none"
      {...props}
    >
      <span className="grid size-14 place-items-center rounded-full border border-white/30 bg-hill-dark/60 transition group-hover:bg-hill-dark group-active:scale-95 group-focus-visible:outline-3 group-focus-visible:outline-star">
        <Icon name={icon} filled={isFilled} />
      </span>
      {children}
    </button>
  );
}
