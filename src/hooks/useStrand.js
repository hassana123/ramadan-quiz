"use client";

import { useEffect, useRef, useState } from "react";
import { createScene } from "@/lib/strand/scene";

const BEAD_PIXELS = 72; // how far a finger moves one bead
const SMALLEST_DRAG = 8; // less than this is a tap
const ENOUGH = 0.55; // the part of the way after which a bead goes on by itself
const MOST_TILT = 25; // degrees

const limit = (value) => Math.max(-1, Math.min(1, value));

// The 3D tasbih on a canvas, which follows the count, a finger and the way the phone is held.
// Put stageProps on the button around the canvas.
// hasFailed: the device can't draw in 3D.
export function useStrand({ id, count, target, onCount, onUndo }) {
  const canvasRef = useRef(null);
  const scene = useRef(null);
  const drag = useRef(null); // { x, moved, done }: done is how many beads this finger has moved
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const fail = () => setHasFailed(true);
    try {
      scene.current = createScene(canvas, {
        isCalm: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        onFrame: (middle) => canvas.parentElement.style.setProperty("--middle", `${middle}px`),
      });
    } catch {
      // The screen has to draw the flat beads instead, and only now do we know.
      const timer = setTimeout(fail, 0);
      return () => clearTimeout(timer);
    }
    canvas.addEventListener("webglcontextlost", fail);

    // The way it is held at first is level. iPhones ask for permission first, so they skip this.
    let level = null;
    function hold({ beta, gamma }) {
      if (beta === null || gamma === null) return;
      level ??= { beta, gamma };
      level = {
        beta: level.beta + (beta - level.beta) * 0.01,
        gamma: level.gamma + (gamma - level.gamma) * 0.01,
      };
      scene.current?.tilt(
        limit((gamma - level.gamma) / MOST_TILT),
        limit((beta - level.beta) / MOST_TILT),
      );
    }
    const canTilt =
      "DeviceOrientationEvent" in window && !window.DeviceOrientationEvent.requestPermission;
    if (canTilt) window.addEventListener("deviceorientation", hold);

    return () => {
      window.removeEventListener("deviceorientation", hold);
      canvas.removeEventListener("webglcontextlost", fail);
      scene.current?.remove();
      scene.current = null;
    };
  }, []);

  useEffect(() => scene.current?.show({ id, count, target }), [id, count, target]);

  function start(event) {
    if (!event.isPrimary || event.button > 0) return;
    drag.current = { x: event.clientX, moved: false, done: 0 };
  }

  function move(event) {
    const held = drag.current;
    if (!held) {
      if (event.pointerType !== "mouse") return;
      const box = event.currentTarget.getBoundingClientRect();
      scene.current?.tilt(
        limit(((event.clientX - box.left) / box.width) * 2 - 1),
        limit(((event.clientY - box.top) / box.height) * 2 - 1),
      );
      return;
    }
    const moved = held.x - event.clientX;
    if (!held.moved) {
      if (Math.abs(moved) < SMALLEST_DRAG) return;
      held.moved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    let amount = moved / BEAD_PIXELS - held.done;
    if (amount > ENOUGH) {
      onCount();
      held.done += 1;
      amount -= 1;
    } else if (amount < -ENOUGH && count > 0) {
      onUndo();
      held.done -= 1;
      amount += 1;
    }
    // There is nothing to bring back before the first bead, so the cord only gives a little.
    scene.current?.pull(amount < 0 && count === 0 ? Math.max(amount, -2) * 0.2 : limit(amount));
  }

  function stop() {
    if (drag.current?.moved) scene.current?.pull(0);
    else drag.current = null;
  }

  return {
    canvasRef,
    hasFailed,
    stageProps: {
      onPointerDown: start,
      onPointerMove: move,
      onPointerUp: stop,
      onPointerCancel() {
        scene.current?.pull(0);
        drag.current = null;
      },
      onPointerLeave: () => scene.current?.tilt(0, 0),
      onClick() {
        const wasDragged = drag.current?.moved;
        drag.current = null;
        if (!wasDragged) onCount();
      },
    },
  };
}
