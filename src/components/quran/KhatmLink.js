import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { formatShortDate } from "@/lib/dates";
import { formatRange } from "@/lib/khatm";

function getDetail(khatm) {
  if (!khatm || khatm.status === "over") return "See how many pages to read each day";
  if (khatm.status === "finished") return "Masha Allah, you finished!";
  if (khatm.status === "waiting") return `Starts on ${formatShortDate(khatm.start)}`;
  if (khatm.isDoneToday) return `Day ${khatm.day} of ${khatm.length} is done`;
  return `Day ${khatm.day} of ${khatm.length} · ${formatRange(khatm.today)}`;
}

// Opens the plan to finish by Eid, or makes one. khatm: from useQuran
export function KhatmLink({ khatm }) {
  return (
    <Link
      href="/quran/plan"
      className="flex min-h-18 items-center gap-3.5 rounded-3xl border border-star/70 bg-tint-gold px-4 py-3 text-night focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-star"
    >
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-night text-star">
        <Icon name="moon" className="size-5.5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-heading font-medium">Finish by Eid</span>
        <span className="block text-sm leading-5 text-ink/75">{getDetail(khatm)}</span>
      </span>
      <Icon name="right" className="size-5 shrink-0" />
    </Link>
  );
}
