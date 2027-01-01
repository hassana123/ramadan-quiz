import { KIND } from "./draw";

// Where every part of the tasbih is. The beads lie on a ring that is tipped towards the person.
// At the front is a gap, where the fingers are: beads still to say wait on the right, and each
// one that is said slides across to the left.

const SHOWN = 21; // beads on the ring at once. A longer strand keeps coming round the back.
const GAP = 1.5; // the space at the front, in beads
const HEAD = 1.6; // the room the gold head bead takes on the cord
const DIVIDER = 0.6; // and a small gold one
const DIVIDE_EVERY = 33;

const TIP = 0.82; // how far the ring is tipped, in radians
const DISTANCE = 2.7; // from the eye to the middle of the ring, which is 1 wide
const BEAD = 0.134;
const DROP = 0.42; // how far below the ring its shadow falls

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const smooth = (value) => value * value * (3 - 2 * value);

const countDividers = (beads) => Math.floor(Math.max(0, beads) / DIVIDE_EVERY);

// How much cord one whole round takes.
export const getRoundLength = (target) => target + DIVIDER * countDividers(target - 1) + HEAD;

const getBeadPlace = (index) => index + 0.5 + DIVIDER * countDividers(index);

// The place on the cord that is at the front when this many are counted.
export function getFront(count, target) {
  if (count <= 0) return -HEAD / 2;
  if (count >= target) return getRoundLength(target) - HEAD / 2;
  const place = count + DIVIDER * countDividers(count);
  return count % DIVIDE_EVERY === 0 ? place - DIVIDER / 2 : place;
}

// Everything on the part of the cord that shows: [{ place, round, type, index }]
function getParts(front, target) {
  const length = getRoundLength(target);
  const from = front - SHOWN / 2;
  const to = front + SHOWN / 2;
  const parts = [];
  for (let round = Math.floor(from / length); round * length - HEAD <= to; round += 1) {
    const start = round * length;
    const add = (type, index, place) => {
      if (place >= from && place < to) parts.push({ type, index, round, place });
    };
    add("head", 0, start - HEAD / 2);
    const first = Math.max(0, Math.floor((from - start) / (1 + DIVIDER / DIVIDE_EVERY)) - 2);
    const last = Math.min(target, first + SHOWN + 6);
    for (let index = first; index < last; index += 1) {
      if (index > 0 && index % DIVIDE_EVERY === 0) {
        add("divider", index, start + getBeadPlace(index) - 0.5 - DIVIDER / 2);
      }
      add("bead", index, start + getBeadPlace(index));
    }
  }
  return parts;
}

// How big the ring can be in this space, and where its middle goes.
export function getFrame(width, height) {
  const zoom = Math.min((width / 2 - 6) / 0.44, (height - 8) / 0.9);
  return { zoom, x: width / 2, y: 4 + zoom * 0.262, middle: 4 + zoom * 0.335 };
}

// state: { front, target, swing, bend, tiltX, tiltY, before, glow }
// Gives the pieces for the painter, the furthest first.
export function getPieces(state, frame) {
  const { front, target, swing, bend, tiltX, tiltY, before, glow } = state;
  const tip = TIP + tiltY;
  const lean = swing + tiltX;
  const [sinTip, cosTip, sinLean, cosLean] = [Math.sin(tip), Math.cos(tip), Math.sin(lean), Math.cos(lean)];

  // Turns a direction in the ring's own space towards the eye.
  function turn([x, y, z]) {
    const leanX = x * cosLean - y * sinLean;
    const leanY = x * sinLean + y * cosLean;
    return [leanX, leanY * cosTip - z * sinTip, leanY * sinTip + z * cosTip];
  }
  function see(point) {
    const [x, y, z] = turn(point);
    const scale = frame.zoom / (DISTANCE - z);
    return { x: frame.x + x * scale, y: frame.y - y * scale, z, scale };
  }
  const getAngle = (away) => {
    const near = clamp(away * 2, -1, 1);
    const moved = away + (GAP / 2) * near * (1.5 - 0.5 * near * near);
    return (moved / (SHOWN + GAP)) * 2 * Math.PI;
  };
  const ring = (angle) => [Math.sin(angle), 0, Math.cos(angle)];

  const shadows = [];
  const things = [];

  getParts(front, target).forEach(({ type, index, round, place }) => {
    const away = place - front;
    const angle = getAngle(away);
    const [x, , z] = ring(angle);
    const spot = see([x, 0, z]);
    // At the back, one end of the cord leaves as the other arrives.
    const edge = smooth(clamp((SHOWN / 2 - Math.abs(away)) * 5, 0, 1));
    const size = BEAD * spot.scale * edge;
    const far = clamp((1 - spot.z) / 2, 0, 1);
    const cord = turn([Math.cos(angle), 0, -Math.sin(angle)]);

    const shade = see([x + 0.04, -DROP, z + 0.03]);
    const shadeSize = BEAD * 1.7 * shade.scale * edge;
    shadows.push({
      kind: KIND.shadow,
      x: shade.x,
      y: shade.y,
      across: [shadeSize, 0],
      up: [0, -shadeSize * 0.75],
    });

    const ball = (kind, dy, scale, more) => ({
      kind,
      z: spot.z,
      x: spot.x,
      y: spot.y + dy * size,
      across: [size * scale, 0],
      up: [0, -size * scale],
      cord,
      far,
      glow,
      ...more,
    });

    if (type === "bead") {
      let lit = 0;
      if (round === 0) lit = smooth(clamp(0.5 - away, 0, 1));
      else if (round < 0) lit = before;
      lit *= smooth(clamp((away + SHOWN / 2) / 2.5, 0, 1));
      things.push(
        ball(KIND.stone, 0, 1, { lit, seed: ((index * 7.31) % 50) + 1, roll: index * 2.4 + place - front * 1.15 }),
      );
    } else if (type === "divider") {
      things.push(ball(KIND.gold, 0, 0.6));
    } else {
      // The head bead: gold, with a smaller one and the silk tassel hanging from it.
      const long = size * (1.2 + 1.6 * clamp((spot.z + 1) / 2, 0, 1));
      const top = spot.y + size * 2.05;
      things.push(
        {
          kind: KIND.tassel,
          z: spot.z - 0.002,
          x: spot.x + bend * size * 0.3,
          y: top + long * 0.86,
          across: [size * 1.9, 0],
          up: [0, -long],
          far,
          bend,
          seed: 3,
        },
        ball(KIND.gold, 1.62, 0.55, { z: spot.z - 0.001 }),
        ball(KIND.gold, 0, 1.28),
      );
    }
  });

  const cord = Array.from({ length: 72 }, (_, index) => {
    const from = see(ring((index / 72) * 2 * Math.PI));
    const to = see(ring(((index + 1.15) / 72) * 2 * Math.PI));
    const across = [(to.x - from.x) / 2, (to.y - from.y) / 2];
    const length = Math.hypot(...across) || 1;
    const thick = 0.015 * from.scale;
    return {
      kind: KIND.cord,
      x: (from.x + to.x) / 2,
      y: (from.y + to.y) / 2,
      across,
      up: [(-across[1] / length) * thick, (across[0] / length) * thick],
      far: clamp((1 - from.z) / 2, 0, 1),
    };
  });

  return [...shadows, ...cord, ...things.sort((first, second) => first.z - second.z)];
}
