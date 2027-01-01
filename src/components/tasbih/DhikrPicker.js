"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Icon } from "@/components/ui/Icon";
import { SheetTitle } from "@/components/ui/SheetTitle";
import { StatusMark } from "@/components/ui/StatusMark";
import { TextField } from "@/components/ui/TextField";
import { cn } from "@/lib/cn";
import { AFTER_PRAYER, GROUPS, isTarget } from "@/lib/tasbih";
import { TargetField } from "./TargetField";
import { TARGET_ERROR } from "./TargetSheet";

const LONGEST = 200;

function getDetail({ detail, note, times, source }) {
  const number = times && (times === 100 ? "100 times a day" : `${times} times`);
  return [detail, note, number, source].filter(Boolean).join(" · ");
}

function DhikrRow({ dhikr, isChosen, onChoose, onRemove }) {
  const detail = getDetail(dhikr);
  return (
    <li className="flex items-center gap-2 border-b border-line/20">
      <button
        type="button"
        aria-pressed={isChosen}
        onClick={() => onChoose(dhikr.id)}
        className="flex min-h-16 min-w-0 flex-1 items-center gap-3 py-3 text-left focus-visible:outline-3 focus-visible:outline-star"
      >
        <span className="min-w-0 flex-1">
          {dhikr.arabic && (
            <span lang="ar" dir="rtl" className="mb-1 block text-right font-arabic text-xl leading-9 text-night">
              {dhikr.arabic}
            </span>
          )}
          <span dir="auto" className="block font-medium wrap-anywhere">
            {dhikr.name}
          </span>
          {detail && <span className="block text-sm text-muted">{detail}</span>}
        </span>
        <StatusMark isDone={isChosen} />
      </button>
      {onRemove && (
        <button
          type="button"
          aria-label={`Delete ${dhikr.name}`}
          onClick={() => onRemove(dhikr.id)}
          className="grid size-11 shrink-0 place-items-center rounded-full text-muted focus-visible:outline-3 focus-visible:outline-star"
        >
          <Icon name="cross" className="size-5" />
        </button>
      )}
    </li>
  );
}

function OwnDhikrForm({ onSave, onBack, onClose }) {
  const [name, setName] = useState("");
  const [target, setTarget] = useState("33");
  const [errors, setErrors] = useState({});

  function save(event) {
    event.preventDefault();
    const found = {
      name: name.trim() ? "" : "Write the dhikr first.",
      target: isTarget(Number(target)) ? "" : TARGET_ERROR,
    };
    setErrors(found);
    if (!found.name && !found.target) onSave({ name: name.trim(), target: Number(target) });
  }

  return (
    <form noValidate onSubmit={save} className="space-y-5 px-4 pt-5 pb-8">
      <SheetTitle onClose={onClose}>Add your own</SheetTitle>
      <TextField
        label="Your dhikr"
        hint="Arabic or any other language"
        dir="auto"
        maxLength={LONGEST}
        value={name}
        error={errors.name}
        onChange={(event) => setName(event.target.value)}
      />
      <TargetField value={target} onChange={setTarget} error={errors.target} />
      <div className="flex flex-col items-center gap-3">
        <Button variant="dark" fullWidth type="submit">
          Save and start
        </Button>
        <Button variant="link" className="text-sm text-link" onClick={onBack}>
          Back to the list
        </Button>
      </div>
    </form>
  );
}

function PickerContent({ chosen, own, onChoose, onAdd, onRemove, onClose }) {
  const [isAdding, setIsAdding] = useState(false);

  function finish(action) {
    return (value) => {
      action(value);
      onClose();
    };
  }

  if (isAdding) {
    return <OwnDhikrForm onSave={finish(onAdd)} onBack={() => setIsAdding(false)} onClose={onClose} />;
  }

  const groups = [
    { title: "After each prayer", list: [AFTER_PRAYER] },
    { title: "Your own", list: own, isOwn: true },
    ...GROUPS,
  ].filter(({ list }) => list.length > 0);

  return (
    <div className="flex h-[calc(var(--screen)*0.85)] flex-col px-4 pt-5">
      <SheetTitle onClose={onClose}>Choose a dhikr</SheetTitle>
      <div className="mt-3 min-h-0 flex-1 overflow-y-auto">
        {groups.map(({ title, list, isOwn }, index) => (
          <section key={title} className={cn(index > 0 && "mt-6")}>
            <h3 className="text-sm font-medium text-muted">{title}</h3>
            <ul>
              {list.map((dhikr) => (
                <DhikrRow
                  key={dhikr.id}
                  dhikr={dhikr}
                  isChosen={dhikr.id === chosen}
                  onChoose={finish(onChoose)}
                  onRemove={isOwn ? onRemove : undefined}
                />
              ))}
            </ul>
          </section>
        ))}
      </div>
      <div className="pt-3 pb-6">
        <Button
          variant="dark"
          fullWidth
          icon={<Icon name="plus" className="size-5" />}
          onClick={() => setIsAdding(true)}
        >
          Add your own
        </Button>
      </div>
    </div>
  );
}

export function DhikrPicker({ isOpen, onClose, ...props }) {
  return (
    <Dialog isOpen={isOpen} onClose={onClose} label="Choose a dhikr" place="sheet">
      <PickerContent onClose={onClose} {...props} />
    </Dialog>
  );
}
