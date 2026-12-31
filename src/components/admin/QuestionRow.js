import { Icon } from "@/components/ui/Icon";

// One question with its answer. action: { icon, label, onClick, disabled }
export function QuestionRow({ question, note, action }) {
  return (
    <li className="flex items-start gap-3 border-b border-line/20 py-3.5">
      <div className="min-w-0 flex-1">
        <p className="leading-5.5 font-medium">{question.question}</p>
        <p className="mt-1 text-sm text-leaf-dark">{question.answer}</p>
        <p className="mt-1 text-[0.8125rem] text-muted">
          {[question.level, question.topic, question.source].filter(Boolean).join(" · ")}
        </p>
        {note && <p className="mt-1 text-[0.8125rem] font-medium text-coffee-light">{note}</p>}
      </div>
      <button
        type="button"
        aria-label={`${action.label}: ${question.question}`}
        disabled={action.disabled}
        onClick={action.onClick}
        className="grid size-11 shrink-0 place-items-center rounded-full bg-mist/60 text-night focus-visible:outline-3 focus-visible:outline-star disabled:opacity-35"
      >
        <Icon name={action.icon} className="size-5" />
      </button>
    </li>
  );
}
