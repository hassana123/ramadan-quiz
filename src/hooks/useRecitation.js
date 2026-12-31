"use client";

import { useEffect, useRef, useState } from "react";
import { checkRecitation } from "@/lib/recitation";
import { canHearSpeech, listenToArabic } from "@/services/speech";

const NO_SPEECH = "no-speech";
const LONGEST_WAIT = 4000; // for the last words, after someone taps Done

// Listens to someone saying a verse and checks the words.
// status: "ready", "listening", "checking", "checked" or "failed" (then error says why)
export function useRecitation(verse) {
  const session = useRef(null);
  const timer = useRef(null);
  const text = useRef("");
  const [status, setStatus] = useState("ready");
  const [result, setResult] = useState([]); // true or false for each word
  const [error, setError] = useState(null);

  function close() {
    clearTimeout(timer.current);
    session.current?.cancel();
    session.current = null;
  }

  useEffect(() => close, []);

  function end(problem) {
    close();
    // Silence isn't a fault: show what was heard, even if that is nothing.
    if (problem && problem !== NO_SPEECH && !text.current) {
      setError(problem);
      setStatus("failed");
      return;
    }
    setResult(checkRecitation(verse, text.current));
    setStatus("checked");
  }

  function handleText(heard) {
    text.current = heard;
    const words = checkRecitation(verse, heard);
    setResult(words);
    if (words.every(Boolean)) end(null);
  }

  function start() {
    close();
    text.current = "";
    setResult([]);
    setError(null);
    setStatus("listening");
    try {
      session.current = listenToArabic({ onText: handleText, onEnd: end });
    } catch {
      end("unavailable");
    }
  }

  function finish() {
    setStatus("checking");
    timer.current = setTimeout(() => end(null), LONGEST_WAIT);
    session.current?.finish();
  }

  function reset() {
    close();
    setStatus("ready");
  }

  return {
    isSupported: canHearSpeech(),
    status,
    result,
    error,
    heard: result.filter(Boolean).length,
    start,
    finish,
    reset,
  };
}
