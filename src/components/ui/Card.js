import { cn } from "@/lib/cn";

const tones = {
  plain: "border border-line/30 bg-white text-ink",
  coffee: "bg-coffee text-white", // today's quiz
  night: "bg-hadith text-white", // hadith of the day
  mist: "bg-mist text-ink", // the correct answer
};

export function Card({ tone = "plain", className, children, ...props }) {
  return (
    <div className={cn("rounded-2xl p-4", tones[tone], className)} {...props}>
      {children}
    </div>
  );
}
