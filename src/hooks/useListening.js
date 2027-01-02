"use client";

import { useEffect, useRef, useState } from "react";
import { DEFAULT_LISTENING, getReciter, getVerseAfter } from "@/lib/listening";
import { getNextVerse, getVerseBefore, getVersePage } from "@/lib/reader";
import { STORAGE_KEYS } from "@/lib/storageKeys";
import { getVerseAudioUrl } from "@/services/quranText";
import { useLocalStorage } from "./useLocalStorage";

const MINUTE = 60_000;
const EMPTY_SLEEP = { minutes: 0, at: null };

// Plays the Qur'an from one verse to the next, and turns the page along with it.
// Put audioProps on an <audio>. verse: { surah, verse } or null when nothing is open.
// status: "loading", "playing", "paused" or "failed"
export function useListening({ page, onTurnPage }) {
  const ref = useRef(null);
  const [verse, setVerse] = useState(null);
  const [status, setStatus] = useState("paused");
  const [saved, setSettings] = useLocalStorage(STORAGE_KEYS.listening, DEFAULT_LISTENING);
  const [, setLastHeard] = useLocalStorage(STORAGE_KEYS.lastHeard, null);
  const [sleep, setSleep] = useState(EMPTY_SLEEP);
  const settings = { ...DEFAULT_LISTENING, ...saved };
  const { speed, ending } = settings;
  const reciter = getReciter(settings.reciter);

  useEffect(() => {
    const audio = ref.current;
    return () => audio?.pause();
  }, []);

  useEffect(() => {
    ref.current.defaultPlaybackRate = speed; // for the verses after this one
    ref.current.playbackRate = speed;
  }, [speed]);

  async function play() {
    setStatus("loading");
    try {
      await ref.current.play();
    } catch (error) {
      // Moving on while a verse loads also ends up here, and that isn't a failure.
      if (error.name === "AbortError") return;
      // Some phones only play after a tap on this page.
      setStatus(error.name === "NotAllowedError" ? "paused" : "failed");
    }
  }

  function start(next, voice = reciter) {
    const getUrl = (place) => getVerseAudioUrl(place.surah.number, place.verse, voice.value);
    setVerse(next);
    setLastHeard({ surah: next.surah.number, verse: next.verse });
    ref.current.src = getUrl(next);
    play();
    if ("mediaSession" in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: `${next.surah.name}, verse ${next.verse}`,
        artist: voice.name,
        album: "Hallaly",
        artwork: [{ src: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" }],
      });
    }
    const after = getVerseAfter(next, ending);
    if (after) new Audio().src = getUrl(after); // ready in time, so there is no gap
  }

  function stop() {
    ref.current.pause();
    setVerse(null);
    setSleep(EMPTY_SLEEP);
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

  const next = () => moveTo(getNextVerse(verse));
  const back = () => moveTo(getVerseBefore(verse));

  // The buttons on the lock screen and on headphones.
  useEffect(() => {
    if (!("mediaSession" in navigator) || !verse) return;
    const actions = { previoustrack: back, nexttrack: next, play, pause: () => ref.current.pause() };
    Object.entries(actions).forEach(([name, action]) => navigator.mediaSession.setActionHandler(name, action));
    return () => Object.keys(actions).forEach((name) => navigator.mediaSession.setActionHandler(name, null));
  });

  return {
    verse,
    status,
    reciter,
    settings,
    sleepMinutes: sleep.minutes,
    start,
    stop,
    next,
    back,
    toggle() {
      if (status === "playing" || status === "loading") ref.current.pause();
      else if (status === "failed") start(verse);
      else play();
    },
    // change({ speed: 1.25 }). Another reciter starts with the verse that is open.
    change(changes) {
      setSettings({ ...settings, ...changes });
      if (changes.reciter && verse) start(verse, getReciter(changes.reciter));
    },
    // Stops after the verse that is playing when the time is up. 0 turns it off.
    setSleep: (minutes) => setSleep(minutes ? { minutes, at: Date.now() + minutes * MINUTE } : EMPTY_SLEEP),
    audioProps: {
      ref,
      onPlaying: () => setStatus("playing"),
      onWaiting: () => setStatus("loading"),
      onEnded: () => moveTo(sleep.at && Date.now() >= sleep.at ? null : getVerseAfter(verse, ending)),
      onError: () => verse && setStatus("failed"),
      onPause: ({ currentTarget }) => {
        if (!currentTarget.ended) setStatus("paused");
      },
    },
  };
}
