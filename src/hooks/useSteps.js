"use client";

import { useEffect, useState } from "react";

// const step = useSteps(DURATIONS);
// Moves from step 0 to the last one, waiting durations[step] milliseconds each time.
// Keep the list outside the component so it doesn't restart on every render.
export function useSteps(durations) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (step >= durations.length) return;
    const timer = setTimeout(() => setStep(step + 1), durations[step]);
    return () => clearTimeout(timer);
  }, [step, durations]);

  return step;
}
