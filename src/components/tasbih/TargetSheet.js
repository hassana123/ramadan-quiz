"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { SheetTitle } from "@/components/ui/SheetTitle";
import { isTarget, MOST } from "@/lib/tasbih";
import { TargetField } from "./TargetField";

export const TARGET_ERROR = `Choose a number from 1 to ${MOST.toLocaleString("en")}.`;

function TargetForm({ target, onSave, onClose }) {
  const [value, setValue] = useState(String(target));
  const [error, setError] = useState("");

  function save(event) {
    event.preventDefault();
    if (!isTarget(Number(value))) {
      setError(TARGET_ERROR);
      return;
    }
    onSave(Number(value));
    onClose();
  }

  return (
    <form noValidate onSubmit={save} className="space-y-5 px-4 pt-5 pb-8">
      <SheetTitle onClose={onClose}>Your number</SheetTitle>
      <TargetField value={value} onChange={setValue} error={error} />
      <Button variant="dark" fullWidth type="submit">
        Save
      </Button>
    </form>
  );
}

export function TargetSheet({ isOpen, onClose, ...props }) {
  return (
    <Dialog isOpen={isOpen} onClose={onClose} label="Your number" place="sheet">
      <TargetForm onClose={onClose} {...props} />
    </Dialog>
  );
}
