"use client";

import { useState } from "react";
import { Dialog } from "@/components/ui/Dialog";
import { Icon } from "@/components/ui/Icon";
import { SheetTitle } from "@/components/ui/SheetTitle";
import { DEED_GROUPS, getDeeds } from "@/lib/deeds";

function Ideas({ deed, onChoose, onClose }) {
  const [group, setGroup] = useState("all");

  return (
    <div className="px-4 pt-6 pb-8">
      <SheetTitle onClose={onClose}>Choose a deed</SheetTitle>
      <div role="group" aria-label="Kind of deed" className="mt-3 flex flex-wrap gap-2">
        {DEED_GROUPS.map(({ value, text }) => (
          <button
            key={value}
            type="button"
            aria-pressed={value === group}
            onClick={() => setGroup(value)}
            className="min-h-11 rounded-full border border-line/50 bg-white px-4 text-sm font-medium focus-visible:outline-3 focus-visible:outline-star aria-pressed:border-night aria-pressed:bg-night aria-pressed:text-white"
          >
            {text}
          </button>
        ))}
      </div>
      <ul className="mt-5 space-y-2.5">
        {getDeeds(deed.day, group).map(({ id, title, detail }) => (
          <li key={id}>
            <button
              type="button"
              aria-pressed={id === deed.id}
              onClick={() => onChoose(id)}
              className="flex w-full items-center gap-3 rounded-[20px] border border-line/20 bg-white px-4 py-3 text-left focus-visible:outline-3 focus-visible:outline-star aria-pressed:border-leaf aria-pressed:bg-selected"
            >
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{title}</span>
                <span className="block text-sm text-muted">{detail}</span>
              </span>
              <Icon name={id === deed.id ? "check" : "right"} className="size-5 shrink-0 text-muted" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

// All the ideas, for someone who can't do the deed of the day.
export function DeedPicker({ isOpen, onClose, deed, onChoose }) {
  return (
    <Dialog isOpen={isOpen} onClose={onClose} label="Choose a deed" place="sheet">
      <Ideas deed={deed} onChoose={onChoose} onClose={onClose} />
    </Dialog>
  );
}
