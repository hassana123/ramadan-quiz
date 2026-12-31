"use client";

import { useEffect, useState } from "react";
import { QUIET_END, QUIET_SECONDS, QUIET_STEPS } from "@/lib/quietMoment";

// Goes through the steps by itself. message is null when it isn't on.
export function useQuietMoment() {
  const [step, setStep] = useState(null);
  const isOn = step !== null;
  const isOver = step === QUIET_STEPS.length;

  useEffect(() => {
    if (!isOn || isOver) return;
    const timer = setTimeout(() => setStep(step + 1), QUIET_SECONDS * 1000);
    return () => clearTimeout(timer);
  }, [isOn, isOver, step]);

  return {
    isOn,
    isOver,
    message: isOver ? QUIET_END : (QUIET_STEPS[step] ?? null),
    start: () => setStep(0),
    stop: () => setStep(null),
  };
}
