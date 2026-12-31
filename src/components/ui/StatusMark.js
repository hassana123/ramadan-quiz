import { Icon } from "./Icon";

// A green tick, or an empty circle.
export function StatusMark({ isDone }) {
  return isDone ? (
    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-leaf-dark text-white">
      <Icon name="check" className="size-4 [stroke-width:3]" />
    </span>
  ) : (
    <span className="size-7 shrink-0 rounded-full border-2 border-line/60" />
  );
}
