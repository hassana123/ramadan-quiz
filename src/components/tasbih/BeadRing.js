const CENTRE = 160;
const RADIUS = 146;
const MOST_BEADS = 100;

// One bead for each time the phrase is said. Counted beads are gold.
function Beads({ count, target }) {
  const size = Math.min(11, (RADIUS * Math.PI * 0.8) / target);
  return Array.from({ length: target }, (_, index) => {
    const angle = ((index + 0.5) / target) * 2 * Math.PI - Math.PI / 2;
    return (
      <circle
        key={index}
        cx={(CENTRE + RADIUS * Math.cos(angle)).toFixed(1)}
        cy={(CENTRE + RADIUS * Math.sin(angle)).toFixed(1)}
        r={index === count - 1 ? size + 1.5 : size}
        className={index < count ? "fill-star" : "fill-white/18"}
      />
    );
  });
}

// A plain ring, for numbers too big for beads.
function Ring({ count, target }) {
  const ring = { cx: CENTRE, cy: CENTRE, r: RADIUS, fill: "none", strokeWidth: 12, pathLength: target };
  return (
    <>
      <circle {...ring} className="stroke-white/18" />
      {count > 0 && (
        <circle
          {...ring}
          strokeDasharray={`${count} ${target}`}
          strokeLinecap="round"
          transform={`rotate(-90 ${CENTRE} ${CENTRE})`}
          className="stroke-star"
        />
      )}
    </>
  );
}

export function BeadRing({ count, target }) {
  const Shape = target <= MOST_BEADS ? Beads : Ring;
  return (
    <svg viewBox="0 0 320 320" className="absolute inset-0 size-full" aria-hidden="true">
      <Shape count={count} target={target} />
    </svg>
  );
}
