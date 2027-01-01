"use client";

import { useEffect, useState } from "react";

const WAIT_MS = 2500;

// iPhones only share the compass after the person allows it, and only after a tap.
const needsAsking = () => typeof window.DeviceOrientationEvent?.requestPermission === "function";

// Degrees clockwise from north for the top of the phone. null when this event doesn't know.
function readHeading(event) {
  if (typeof event.webkitCompassHeading === "number") return event.webkitCompassHeading;
  if (!event.absolute || event.alpha === null) return null;
  const turned = window.screen.orientation?.angle ?? 0;
  return (360 - event.alpha + turned) % 360;
}

// const { status, heading, start } = useCompass();
// status: "off", "on", "none" (no compass here) or "blocked". heading keeps counting past 360, so
// that a dial never spins the long way round.
export function useCompass() {
  const [status, setStatus] = useState("off");
  const [heading, setHeading] = useState(0);
  const isListening = status === "waiting" || status === "on";

  useEffect(() => {
    if (!isListening) return undefined;
    const name = "ondeviceorientationabsolute" in window ? "deviceorientationabsolute" : "deviceorientation";
    const timer = setTimeout(() => setStatus((now) => (now === "waiting" ? "none" : now)), WAIT_MS);
    function read(event) {
      const next = readHeading(event);
      if (next === null) return;
      setStatus("on");
      setHeading((old) => {
        const turn = ((next - old) % 360 + 540) % 360 - 180;
        return Math.abs(turn) < 0.5 ? old : old + turn;
      });
    }
    window.addEventListener(name, read);
    return () => {
      clearTimeout(timer);
      window.removeEventListener(name, read);
    };
  }, [isListening]);

  async function start() {
    if (needsAsking()) {
      const answer = await window.DeviceOrientationEvent.requestPermission().catch(() => "denied");
      if (answer !== "granted") {
        setStatus("blocked");
        return;
      }
    }
    setStatus("waiting");
  }

  return { status, heading, start };
}
