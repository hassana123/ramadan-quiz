"use client";

import { useState } from "react";
import { ActivityIcon } from "@/components/ui/ActivityIcon";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { SheetTitle } from "@/components/ui/SheetTitle";
import { StatusMark } from "@/components/ui/StatusMark";
import { Stepper } from "@/components/ui/Stepper";
import { useDeeds } from "@/hooks/useDeeds";
import { useQuran } from "@/hooks/useQuran";
import { useTasbih } from "@/hooks/useTasbih";
import { cn } from "@/lib/cn";
import { PAGES, PRAYERS } from "@/lib/quran";

function Choice({ name, picture, title, detail, isChosen, onChoose }) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-center gap-4 rounded-[20px] border-2 px-4 py-3.5 has-focus-visible:outline-3 has-focus-visible:outline-star",
        isChosen ? "border-leaf bg-selected" : "border-line/20 bg-white",
      )}
    >
      <input
        type="radio"
        name="activity"
        value={name}
        checked={isChosen}
        onChange={() => onChoose(name)}
        className="sr-only"
      />
      <ActivityIcon name={picture} className="size-12 shrink-0" />
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{title}</span>
        <span className="block text-sm text-muted">{detail}</span>
      </span>
      <StatusMark isDone={isChosen} />
    </label>
  );
}

function QuickAddForm({ onClose, onlyQuran }) {
  const quran = useQuran();
  const tasbih = useTasbih();
  const { days, toggle } = useDeeds();
  const todaysDeed = days.at(-1);
  const [chosen, setChosen] = useState("quran");
  const [pages, setPages] = useState(Math.ceil(quran.goal.pagesPerDay / PRAYERS.length));

  function savePages() {
    quran.logPages(pages);
    onClose();
  }

  function saveDeed() {
    toggle(todaysDeed);
    onClose();
  }

  const deedDetail = todaysDeed?.isDone ? "Today's deed is done" : "Today's deed is waiting";

  return (
    <div className="space-y-3 px-4 pt-3 pb-8">
      <div aria-hidden="true" className="mx-auto h-1 w-11 rounded-full bg-mist" />
      <SheetTitle onClose={onClose}>
        {onlyQuran ? "How much did you read?" : "What did you do?"}
      </SheetTitle>

      <Choice
        name="quran"
        picture="quran"
        title="Read Qur'an"
        detail={`${quran.pagesToday} of ${quran.goal.pagesPerDay} pages today`}
        isChosen={chosen === "quran"}
        onChoose={setChosen}
      />
      {chosen === "quran" && (
        <Stepper value={pages} onChange={setPages} max={PAGES} unit="page" units="pages" />
      )}
      {chosen === "quran" && quran.pagesToday > 0 && (
        <button
          type="button"
          onClick={quran.clearToday}
          className="mx-auto block min-h-11 text-sm text-link underline underline-offset-4"
        >
          Made a mistake? Clear today&apos;s pages
        </button>
      )}
      {!onlyQuran && (
        <>
          <Choice
            name="tasbih"
            picture="tasbih"
            title="Tasbih"
            detail={`${tasbih.total} counted today`}
            isChosen={chosen === "tasbih"}
            onChoose={setChosen}
          />
          <Choice
            name="deed"
            picture="deed"
            title={todaysDeed?.title ?? "Good deed"}
            detail={deedDetail}
            isChosen={chosen === "deed"}
            onChoose={setChosen}
          />
        </>
      )}

      <div className="pt-2 pb-2">
        {chosen === "quran" && (
          <Button variant="dark" fullWidth onClick={savePages}>
            Save {pages} {pages === 1 ? "page" : "pages"}
          </Button>
        )}
        {chosen === "tasbih" && (
          <Button variant="dark" fullWidth href="/tasbih">
            Start counting
          </Button>
        )}
        {chosen === "deed" &&
          (todaysDeed?.isDone ? (
            <Button variant="dark" fullWidth href="/deeds">
              See your deeds
            </Button>
          ) : (
            <Button variant="dark" fullWidth onClick={saveDeed}>
              Mark as done
            </Button>
          ))}
      </div>
    </div>
  );
}

// The sheet for writing down what someone did. onlyQuran shows just the page counter.
export function QuickAdd({ isOpen, onClose, onlyQuran = false }) {
  return (
    <Dialog isOpen={isOpen} onClose={onClose} label="Add what you did" place="sheet">
      <QuickAddForm onClose={onClose} onlyQuran={onlyQuran} />
    </Dialog>
  );
}
