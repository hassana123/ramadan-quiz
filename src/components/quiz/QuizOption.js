import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

const looks = {
  idle: "bg-white text-ink-soft shadow-[0_7px_0_var(--color-mist)]",
  selected: "bg-selected text-night shadow-[0_7px_0_var(--color-leaf)] inset-ring-3 inset-ring-leaf",
  correct: "bg-correct text-white shadow-[0_0_8px_var(--color-correct)]",
  wrong: "bg-wrong text-white",
  dimmed: "bg-white/16 text-white",
};

const marks = {
  selected: <Icon name="check" className="size-7 rounded-full bg-leaf-dark p-1.5 text-white [stroke-width:3]" />,
  correct: <Icon name="check" className="size-7 [stroke-width:2.5]" />,
  wrong: <Icon name="cross" className="size-6 [stroke-width:2.5]" />,
};

const spoken = { correct: "Correct answer", wrong: "Wrong answer" };

// status: "idle", "selected", "correct", "wrong", or "dimmed" for the rest after answering
export function QuizOption({ status = "idle", children, ...props }) {
  return (
    <button
      type="button"
      aria-pressed={status === "selected" || status === "correct" || status === "wrong"}
      className={cn(
        "relative min-h-16 w-full rounded-4xl px-14 py-4 text-sm font-bold tracking-wide uppercase transition",
        "focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-star",
        looks[status],
      )}
      {...props}
    >
      {children}
      {marks[status] && (
        <span aria-hidden="true" className="absolute inset-y-0 right-4 grid place-items-center">
          {marks[status]}
        </span>
      )}
      {spoken[status] && <span className="sr-only">. {spoken[status]}</span>}
    </button>
  );
}
