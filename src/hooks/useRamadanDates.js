"use client";

import { useEffect, useState } from "react";
import { addDays, toDayNumber } from "@/lib/dates";
import { getHijriMonth } from "@/lib/hijri";
import { fetchRamadan, saveRamadan } from "@/services/moonDates";

// When a Ramadan begins and how long it lasts, for an admin to change.
// status: "loading", "ready", "saving", "failed" (didn't load) or "not-saved"
export function useRamadanDates(year) {
  const [saved, setSaved] = useState(null); // { usualStart, start, length }
  const [choice, setChoice] = useState({});
  const [status, setStatus] = useState("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isCurrent = true;
    fetchRamadan(year).then(
      (ramadan) => {
        if (!isCurrent) return;
        setSaved(ramadan);
        setStatus(ramadan ? "ready" : "failed");
      },
      () => isCurrent && setStatus("failed"),
    );
    return () => {
      isCurrent = false;
    };
  }, [year, attempt]);

  if (!saved) {
    return {
      status,
      retry() {
        setStatus("loading");
        setAttempt(attempt + 1);
      },
    };
  }

  const before = { start: saved.start, length: saved.length ?? getHijriMonth(addDays(saved.start, 15)).length };
  const now = { ...before, ...choice };
  const choose = (changes) => {
    setChoice({ ...choice, ...changes });
    setStatus("ready");
  };

  return {
    status,
    ...now,
    starts: [-1, 0, 1].map((days) => addDays(saved.usualStart, days)),
    eid: addDays(now.start, now.length),
    shift: toDayNumber(now.start) - toDayNumber(saved.usualStart),
    isChanged: now.start !== before.start || now.length !== before.length,
    setStart: (start) => choose({ start }),
    setLength: (length) => choose({ length }),
    async save() {
      setStatus("saving");
      try {
        await saveRamadan(year, now);
        setSaved({ ...saved, ...now });
        setChoice({});
        setStatus("ready");
      } catch {
        setStatus("not-saved");
      }
    },
  };
}
