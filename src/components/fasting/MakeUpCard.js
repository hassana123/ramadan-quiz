"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Dialog } from "@/components/ui/Dialog";
import { SettingsSheet } from "@/components/ui/SettingsSheet";
import { SheetTitle } from "@/components/ui/SheetTitle";
import { Stepper } from "@/components/ui/Stepper";
import { TextField } from "@/components/ui/TextField";
import { formatShortDate } from "@/lib/dates";
import { isInRamadan, MOST_OWED } from "@/lib/fasting";

const SHOWN = 30; // dates in the bowl

function getText({ total, left }) {
  if (total === 0) return "Nothing to make up. Alhamdulillah!";
  if (left === 0) return "You've made up every day. May Allah accept it.";
  return left === 1 ? "day to make up" : "days to make up";
}

function MakeUpSheet({ isOpen, onClose, today, marked, onSave }) {
  const [day, setDay] = useState(today);
  let error;
  if (!day || day > today) error = "Choose today or a day before it.";
  else if (isInRamadan(day)) error = "That day was in Ramadan. Choose another one.";
  else if (marked.includes(day)) error = "You've already marked that day.";

  return (
    <Dialog isOpen={isOpen} onClose={onClose} label="I made up a day" place="sheet">
      <div className="space-y-5 px-4 pt-5 pb-8">
        <SheetTitle onClose={onClose}>Well done!</SheetTitle>
        <TextField
          label="Which day did you fast?"
          type="date"
          max={today}
          value={day}
          error={error}
          onChange={(event) => setDay(event.target.value)}
        />
        <Button
          variant="dark"
          fullWidth
          disabled={Boolean(error)}
          onClick={() => {
            onSave(day);
            onClose();
          }}
        >
          Save
        </Button>
      </div>
    </Dialog>
  );
}

// The days still to fast. Each one made up turns gold.
export function MakeUpCard({ fasting }) {
  const { debt, owed, madeUpDays, today, mark, setOwed } = fasting;
  const [openSheet, setOpenSheet] = useState(null); // "made" or "owed"
  const close = () => setOpenSheet(null);
  const shown = Math.min(SHOWN, debt.total);
  const gold = debt.total > SHOWN ? Math.floor((debt.made / debt.total) * SHOWN) : debt.made;

  return (
    <Card className="rounded-3xl p-5">
      <h2 className="font-heading text-lg font-medium">Make up later</h2>
      <p role="status" className="mt-1 flex items-baseline gap-2 leading-6">
        {debt.left > 0 && <strong className="font-heading text-4xl font-medium text-leaf-dark tabular-nums">{debt.left}</strong>}
        {getText(debt)}
      </p>
      {debt.total > 0 && (
        <>
          <div aria-hidden="true" className="mt-3 flex flex-wrap gap-1.5">
            {Array.from({ length: shown }, (_, index) => (
              <span key={index} className={`size-4 rounded-full ${index < gold ? "bg-star" : "bg-mist"}`} />
            ))}
          </div>
          <p className="mt-2 text-sm text-muted">
            {debt.made} of {debt.total} made up
          </p>
        </>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        {debt.left > 0 && (
          <Button variant="leaf" className="flex-1" onClick={() => setOpenSheet("made")}>
            I made up a day
          </Button>
        )}
        <Button variant="plain" className="flex-1" onClick={() => setOpenSheet("owed")}>
          Days from before
        </Button>
      </div>
      {madeUpDays.length > 0 && (
        <p className="mt-3 flex flex-wrap items-center gap-x-2 text-sm text-muted">
          Last one: {formatShortDate(madeUpDays[0])}
          <Button variant="link" className="text-sm text-link normal-case" onClick={() => mark(madeUpDays[0], null)}>
            Undo
          </Button>
        </p>
      )}
      <MakeUpSheet
        key={openSheet}
        isOpen={openSheet === "made"}
        onClose={close}
        today={today}
        marked={madeUpDays}
        onSave={(day) => mark(day, "madeup")}
      />
      <SettingsSheet title="Days from before" isOpen={openSheet === "owed"} onClose={close}>
        <p className="leading-6">
          Fasts you still owed before you used Hallaly. Days you mark as missed here are added by themselves.
        </p>
        <Stepper value={owed} onChange={setOwed} min={0} max={MOST_OWED} unit="day" units="days" />
      </SettingsSheet>
    </Card>
  );
}
