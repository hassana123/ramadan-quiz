// How far someone is from their next badge. next is undefined when they have them all.
export function BadgeProgress({ points, next, toNext }) {
  if (!next) return <p className="text-sm text-mint">You have every badge. Masha Allah!</p>;

  return (
    <div>
      <div className="flex justify-between gap-3 text-sm">
        <span>
          Next badge: <strong>{next.name}</strong>
        </span>
        <span className="text-mint">{(next.points - points).toLocaleString("en")} points to go</span>
      </div>
      <div aria-hidden="true" className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/15">
        <div className="h-full rounded-full bg-star" style={{ width: `${toNext * 100}%` }} />
      </div>
    </div>
  );
}
