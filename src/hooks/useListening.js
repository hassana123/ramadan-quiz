"use client";

import { useEffect, useRef, useState } from "react";
import { getNextVerse, getVerseBefore, getVersePage } from "@/lib/reader";
import { getVerseAudioUrl } from "@/services/quranText";

const getUrl = ({ surah, verse }) => getVerseAudioUrl(surah.number, verse);

// Plays the Qur'an from one verse to the next, and turns the page along with it.
// Put audioProps on an <audio>. verse: { surah, verse } or null when nothing is open.
// status: "loading", "playing", "paused" or "failed"
export function useListening({ page, onTurnPage }) {
  const ref = useRef(null);
  const [verse, setVerse] = useState(null);
  const [status, setStatus] = useState("paused");

  useEffect(() => {
    const audio = ref.current;
    return () => audio?.pause();
  }, []);

  async function play() {
    setStatus("loading");
    try {
      await ref.current.play();
    } catch (error) {
      // Moving on while a verse loads also ends up here, and that isn't a failure.
      if (error.name !== "AbortError") setStatus("failed");
    }
  }

  function start(next) {
    setVerse(next);
    ref.current.src = getUrl(next);
    play();
    if ("mediaSession" in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: `${next.surah.name}, verse ${next.verse}`,
        artist: "Mahmoud Khalil al-Husary",
      });
    }
    const after = getNextVerse(next);
    if (after) new Audio().src = getUrl(after); // ready in time, so there is no gap
  }

  function moveTo(next) {
    if (!next) {
      stop();
      return;
    }
    // Someone who is looking at another page stays there.
    const isFollowing = getVersePage(verse.surah.number, verse.verse) === page;
    const nextPage = getVersePage(next.surah.number, next.verse);
    if (isFollowing && nextPage !== page) onTurnPage(nextPage);
    start(next);
  }

  function stop() {
    ref.current.pause();
    setVerse(null);
  }

  return {
    verse,
    status,
    start,
    stop,
    toggle() {
      if (status === "playing" || status === "loading") ref.current.pause();
      else if (status === "failed") start(verse);
      else play();
    },
    next: () => moveTo(getNextVerse(verse)),
    back: () => moveTo(getVerseBefore(verse)),
    audioProps: {
      ref,
      onPlaying: () => setStatus("playing"),
      onWaiting: () => setStatus("loading"),
      onEnded: () => moveTo(getNextVerse(verse)),
      onError: () => verse && setStatus("failed"),
      onPause: ({ currentTarget }) => {
        if (!currentTarget.ended) setStatus("paused");
      },
    },
  };
}
