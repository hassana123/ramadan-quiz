import { cn } from "@/lib/cn";

const tones = {
  good: "bg-selected text-correct-dark",
  waiting: "bg-tint-gold text-coffee",
  plain: "bg-mist/60 text-night",
};

// A small label, such as "Chosen by you".
export function Badge({ tone = "plain", children }) {
  return (
    <span className={cn("inline-block rounded-full px-2.5 py-1 text-xs font-semibold", tones[tone])}>
      {children}
    </span>
  );
}
