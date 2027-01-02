"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { getPauseTime, isLastPlay } from "@/lib/repeat";

// Plays one verse again and again, as the repeat settings say. Put audioProps on an <audio>.
// startsPlaying: plays as soon as the verse opens.
// status: "stopped", "playing", "waiting" (the pause between two plays) or "failed"
export function useVerseAudio({ times, pause, speed }, startsPlaying = false) {
  const ref = useRef(null);
  const timer = useRef(null);
  const [status, setStatus] = useState("stopped");
  const [played, setPlayed] = useState(0); // full plays so far
  const [progress, setProgress] = useState(0); // 0 to 1

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    ref.current.defaultPlaybackRate = speed;
    ref.current.playbackRate = speed;
  }, [speed]);

  async function play() {
    setStatus("playing");
    try {
      await ref.current.play();
    } catch (error) {
      // Stopping while it loads also ends up here, and that isn't a failure.
      if (error.name === "AbortError") return;
      // After a refresh, phones only play once someone has tapped the page.
      setStatus(error.name === "NotAllowedError" ? "stopped" : "failed");
    }
  }

  const playFirst = useEffectEvent(() => startsPlaying && play());
  useEffect(() => {
    const first = setTimeout(() => playFirst(), 0);
    return () => clearTimeout(first);
  }, []);

  function stop() {
    clearTimeout(timer.current);
    ref.current.pause();
    setStatus("stopped");
  }

  function toggle() {
    if (status === "playing" || status === "waiting") {
      stop();
      return;
    }
    if (status === "failed") ref.current.load();
    if (isLastPlay(played, times)) setPlayed(0);
    play();
  }

  function handleEnded({ currentTarget }) {
    const count = played + 1;
    setPlayed(count);
    setProgress(0);
    if (isLastPlay(count, times)) {
      setStatus("stopped");
      return;
    }
    setStatus("waiting");
    timer.current = setTimeout(play, getPauseTime(pause, currentTarget.duration, speed));
  }

  return {
    status,
    isActive: status === "playing" || status === "waiting",
    turn: played + 1,
    progress,
    toggle,
    audioProps: {
      ref,
      preload: "none",
      onEnded: handleEnded,
      onError: () => setStatus("failed"),
      // The phone can pause it too, for a call or from the lock screen.
      onPause: ({ currentTarget }) => {
        if (!currentTarget.ended) setStatus("stopped");
      },
      onTimeUpdate: ({ currentTarget: { currentTime, duration, ended } }) =>
        setProgress(duration > 0 && !ended ? currentTime / duration : 0),
    },
  };
}
