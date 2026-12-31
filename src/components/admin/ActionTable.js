const show = (number) => number.toLocaleString("en");
const NOTHING = { people: 0, guests: 0, times: 0 };
const cell = "py-3 pl-3 text-right tabular-nums";

// names: { action: "What it is called" }. rows: { action: { people, guests, times } }
export function ActionTable({ heading, names, rows }) {
  const list = Object.entries(names).map(([action, name]) => ({
    action,
    name,
    ...(rows[action] ?? NOTHING),
  }));

  return (
    <table className="w-full text-sm">
      <thead className="border-b border-line/40 text-xs text-muted">
        <tr>
          <th scope="col" className="pb-2 text-left font-medium">{heading}</th>
          <th scope="col" className="pb-2 pl-3 text-right font-medium">People</th>
          <th scope="col" className="pb-2 pl-3 text-right font-medium">Guests</th>
          <th scope="col" className="pb-2 pl-3 text-right font-medium">Times</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-line/20">
        {list.map(({ action, name, people, guests, times }) => (
          <tr key={action}>
            <th scope="row" className="py-3 text-left font-medium">{name}</th>
            <td className={cell}>{show(people)}</td>
            <td className={cell}>{show(guests)}</td>
            <td className={cell}>{show(times)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
