import Link from "next/link";
import { StatusMark } from "@/components/ui/StatusMark";

const spoken = { done: "Finished", waiting: "Not read yet" };

// A surah or a juz in the list. Tapping it opens the text. status: "done", "reading" or "waiting"
export function ReadingRow({ number, title, detail, arabic, status, href }) {
  return (
    <li className="border-b border-line/20">
      <Link
        href={href}
        className="flex min-h-18 items-center gap-3.5 py-2 focus-visible:outline-3 focus-visible:outline-star"
      >
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-mist text-sm font-medium text-night">
          {number}
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-medium">{title}</p>
          <p className="text-sm text-muted">{detail}</p>
        </div>
        {arabic && (
          <span lang="ar" dir="rtl" className="font-arabic text-[1.375rem] leading-9 text-night">
            {arabic}
          </span>
        )}
        <span className="flex w-18.5 shrink-0 justify-end">
          {status === "reading" ? (
            <span className="rounded-full bg-tint-gold px-3 py-1 text-[0.8125rem] font-medium text-coffee-light">
              Reading
            </span>
          ) : (
            <>
              <StatusMark isDone={status === "done"} />
              <span className="sr-only">{spoken[status]}</span>
            </>
          )}
        </span>
      </Link>
    </li>
  );
}
