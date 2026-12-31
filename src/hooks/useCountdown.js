"use client";

import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";

// const { secondsLeft, restart } = useCountdown(30, { running, onFinish });
// It follows the clock, so it stays right when the phone sleeps or the tab is hidden.
export function useCountdown(seconds, { running = true, onFinish } = {}) {
  const [secondsLeft, setSecondsLeft] = useState(seconds);
  const [round, setRound] = useState(0);
  const remainingMs = useRef(seconds * 1000);
  const finish = useEffectEvent(() => onFinish?.());

  useEffect(() => {
    if (!running || remainingMs.current === 0) return;
    const endsAt = Date.now() + remainingMs.current;

    const timer = setInterval(() => {
      remainingMs.current = Math.max(0, endsAt - Date.now());
      setSecondsLeft(Math.ceil(remainingMs.current / 1000));
      if (remainingMs.current === 0) {
        clearInterval(timer);
        finish();
      }
    }, 200);

    return () => clearInterval(timer);
  }, [running, round]);

  const restart = useCallback(() => {
    remainingMs.current = seconds * 1000;
    setSecondsLeft(seconds);
    setRound((current) => current + 1);
  }, [seconds]);

  return { secondsLeft, restart };
}
