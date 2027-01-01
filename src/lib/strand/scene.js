import { createPainter } from "./draw";
import { getFrame, getFront, getPieces, getRoundLength } from "./layout";

// The moving tasbih. It draws only while something moves, so a phone at rest uses no power.

const FURTHEST_ROLL = 40; // beads. For a bigger change it goes straight there.
const LONGEST_STEP = 1 / 30; // seconds, so a slow phone doesn't make it jump

// A weight on a spring. Moves it for one moment and gives its new { value, speed }.
function spring({ value, speed }, goal, { pull, drag }, time) {
  const next = speed + ((goal - value) * pull - speed * drag) * time;
  return { value: value + next * time, speed: next };
}

const isStill = ({ value, speed }, goal) =>
  Math.abs(goal - value) < 0.0015 && Math.abs(speed) < 0.01;

// Throws when the device can't draw in 3D.
// onFrame gets the height of the ring's middle, for the number inside it.
export function createScene(canvas, { onFrame, isCalm }) {
  const painter = createPainter(canvas);
  let shown = null; // { id, count, target }
  let following = null; // what comes after the last bead of a phrase has moved
  let target = 33;
  let goal = 0;
  let pulled = 0; // how far a finger has moved the next bead
  let front = { value: 0, speed: 0 };
  let swing = { value: 0, speed: 0 };
  let bend = { value: 0, speed: 0 };
  let tilt = { x: 0, y: 0 };
  let tiltGoal = { x: 0, y: 0 };
  let before = 0; // how gold the round that has just ended still is
  let glow = 0;
  let size = { width: 0, height: 0 };
  let frameId = null;
  let last = 0;

  function paint() {
    if (!size.width || !size.height) return;
    const frame = getFrame(size.width, size.height);
    const state = {
      front: front.value,
      target,
      swing: swing.value,
      bend: bend.value,
      tiltX: tilt.x,
      tiltY: tilt.y,
      before,
      glow,
    };
    painter.draw(getPieces(state, frame), size.width, size.height);
  }

  function wake() {
    frameId ??= requestAnimationFrame((now) => {
      last = now;
      frameId = requestAnimationFrame(move);
    });
  }

  // A full round and an empty one look the same from the front, so the next one can begin.
  function startRound(next) {
    front = { ...front, value: front.value - getRoundLength(target) };
    target = next.target;
    goal = getFront(next.count, next.target);
    before = 1;
    following = null;
  }

  function move(now) {
    const time = Math.min((now - last) / 1000, LONGEST_STEP);
    last = now;
    const aim = goal + pulled;
    // Two small steps keep the springs steady.
    for (let step = 0; step < 2; step += 1) {
      front = spring(front, aim, { pull: 300, drag: 27 }, time / 2);
      swing = spring(swing, front.speed * 0.004, { pull: 70, drag: 6 }, time / 2);
      bend = spring(bend, Math.max(-1, Math.min(1, -front.speed * 0.11)), { pull: 55, drag: 4.5 }, time / 2);
    }
    if (following && Math.abs(goal - front.value) < 0.05) startRound(following);
    before = Math.max(0, before - time * 1.3);
    glow = Math.max(0, glow - time * 1.1);
    const ease = Math.min(1, time * 7);
    tilt = {
      x: tilt.x + (tiltGoal.x - tilt.x) * ease,
      y: tilt.y + (tiltGoal.y - tilt.y) * ease,
    };
    paint();

    const isResting =
      !following &&
      isStill(front, goal + pulled) &&
      isStill(swing, 0) &&
      isStill(bend, 0) &&
      before === 0 &&
      glow === 0 &&
      Math.abs(tiltGoal.x - tilt.x) + Math.abs(tiltGoal.y - tilt.y) < 0.002;
    frameId = isResting ? null : requestAnimationFrame(move);
  }

  function jump() {
    front = { value: goal, speed: 0 };
    if (!isCalm) bend = { ...bend, speed: 6 };
  }

  function show(next) {
    const old = shown;
    shown = next;
    if (!old) {
      target = next.target;
      goal = getFront(next.count, next.target);
      front = { value: goal, speed: 0 };
      paint();
      return;
    }
    if (following) startRound(following);

    const isSame = old.id === next.id && old.target === next.target;
    const wasFull = old.count >= old.target;
    if (isSame && wasFull && next.count === 1) {
      startRound(next); // a tap on a full round starts it again
    } else if (isSame) {
      goal = getFront(next.count, target);
      if (next.count >= target && !wasFull) glow = 1;
    } else if (old.id !== next.id && old.count === old.target - 1) {
      goal = getFront(target, target); // the last bead goes first, then the next phrase
      following = next;
      glow = 1;
    } else {
      target = next.target;
      goal = getFront(next.count, target);
      jump();
    }
    if (isCalm || Math.abs(goal - front.value) > FURTHEST_ROLL) {
      if (following) startRound(following);
      glow = 0;
      before = 0;
      jump();
    }
    wake();
  }

  const watcher = new ResizeObserver(([{ contentRect }]) => {
    size = { width: contentRect.width, height: contentRect.height };
    onFrame(getFrame(size.width, size.height).middle);
    paint();
  });
  watcher.observe(canvas);

  return {
    show,
    // amount: 1 is one whole bead to the left.
    pull(amount) {
      pulled = amount;
      wake();
    },
    // x and y from -1 to 1
    tilt(x, y) {
      if (isCalm) return;
      tiltGoal = { x: x * 0.13, y: y * 0.16 };
      wake();
    },
    remove() {
      if (frameId !== null) cancelAnimationFrame(frameId);
      watcher.disconnect();
      painter.remove();
    },
  };
}
