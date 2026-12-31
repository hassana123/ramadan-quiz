// One of the small boxes on the results screen: Questions, Correct, Streak...
export function StatTile({ icon, value, label }) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-xl border border-white/25 bg-white/10 px-1 py-3 text-center text-white">
      {icon}
      <strong className="text-lg tabular-nums">{value}</strong>
      <span className="text-xs">{label}</span>
    </div>
  );
}
