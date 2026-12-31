"use client";

import { useEffect, useEffectEvent, useState } from "react";

const MISSING = "PGRST202"; // the database doesn't have the function yet

// Loads something, and loads it again when key changes. A key of null waits.
// status: "loading", "ready", "failed" or "not-set-up"
// data stays from the last time while the next one loads.
export function useRequest(key, load) {
  const [state, setState] = useState({ key: null, status: "loading", data: null });
  const [attempt, setAttempt] = useState(0);
  const start = useEffectEvent(load);

  useEffect(() => {
    if (key === null) return;
    let isCurrent = true;
    start().then(
      (data) => {
        if (isCurrent) setState({ key, status: "ready", data });
      },
      (error) => {
        if (!isCurrent) return;
        const status = error?.code === MISSING ? "not-set-up" : "failed";
        setState((old) => ({ key, status, data: old.data }));
      },
    );
    return () => {
      isCurrent = false;
    };
  }, [key, attempt]);

  return {
    status: state.key === key && key !== null ? state.status : "loading",
    data: state.data,
    reload: () => setAttempt((count) => count + 1),
  };
}
