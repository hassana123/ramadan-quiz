"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { SheetTitle } from "@/components/ui/SheetTitle";
import { TextField } from "@/components/ui/TextField";
import { cn } from "@/lib/cn";
import { GOOD_TO_START } from "@/lib/memorization";
import { getSurah, SURAHS } from "@/lib/quran";

const simplify = (text) => text.toLowerCase().replace(/[^a-z0-9\u0621-\u064a]/g, "");

function search(text) {
  const wanted = simplify(text);
  return SURAHS.filter(
    ({ number, name, arabic }) =>
      String(number) === wanted ||
      simplify(name).includes(wanted) ||
      simplify(arabic).includes(wanted),
  );
}

function PickerRow({ surah, added, onAdd, onRemove }) {
  const canRemove = added && added.learned.length === 0;
  const label = canRemove ? "Remove" : added ? "Added" : "Add";
  return (
    <li className="flex min-h-16 items-center gap-3 border-b border-line/20 py-2">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-mist text-sm font-medium text-night">
        {surah.number}
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-medium">{surah.name}</p>
        <p className="text-sm text-muted">{surah.verses} verses</p>
      </div>
      <button
        type="button"
        disabled={added && !canRemove}
        onClick={() => (added ? onRemove(surah.number) : onAdd(surah.number))}
        className={cn(
          "min-h-11 min-w-20 rounded-full px-4 text-sm font-medium focus-visible:outline-3 focus-visible:outline-star",
          added ? "bg-mist/60 text-night" : "bg-leaf-dark text-white",
        )}
      >
        {label}
        <span className="sr-only"> {surah.name}</span>
      </button>
    </li>
  );
}

function PickerContent({ surahs, onAdd, onRemove, onClose }) {
  const [text, setText] = useState("");
  const groups = text.trim()
    ? [{ title: "Results", list: search(text) }]
    : [
        { title: "Good to start with", list: GOOD_TO_START.map(getSurah) },
        { title: "All surahs", list: SURAHS },
      ];

  return (
    <div className="flex h-[calc(var(--screen)*0.85)] flex-col px-4 pt-5">
      <SheetTitle onClose={onClose}>Add a surah</SheetTitle>
      <TextField
        label="Find a surah"
        type="search"
        placeholder="Name or number"
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="mt-2"
      />
      <div className="mt-4 min-h-0 flex-1 overflow-y-auto">
        {groups.map(({ title, list }) => (
          <section key={title} className="mb-5">
            <h3 className="text-sm font-medium text-muted">{title}</h3>
            {list.length === 0 && <p className="mt-3">No surah found. Try another spelling.</p>}
            <ul>
              {list.map((surah) => (
                <PickerRow
                  key={surah.number}
                  surah={surah}
                  added={surahs.find(({ number }) => number === surah.number)}
                  onAdd={onAdd}
                  onRemove={onRemove}
                />
              ))}
            </ul>
          </section>
        ))}
      </div>
      <div className="pt-3 pb-6">
        <Button variant="dark" fullWidth onClick={onClose}>
          Done
        </Button>
      </div>
    </div>
  );
}

export function SurahPicker({ isOpen, onClose, ...props }) {
  return (
    <Dialog isOpen={isOpen} onClose={onClose} label="Add a surah" place="sheet">
      <PickerContent onClose={onClose} {...props} />
    </Dialog>
  );
}
