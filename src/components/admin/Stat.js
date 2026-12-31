import { Icon } from "@/components/ui/Icon";

// One big number in a white box. Put it in a <ul>.
export function Stat({ icon, label, value, detail }) {
  return (
    <li className="rounded-3xl border border-line/20 bg-white p-4 md:p-5">
      <span className="grid size-10 place-items-center rounded-2xl bg-mist text-night">
        <Icon name={icon} className="size-5" />
      </span>
      <p className="mt-3 text-sm text-muted">{label}</p>
      <p className="font-heading text-[1.75rem] leading-9 font-semibold">{value}</p>
      <p className="mt-0.5 text-[0.8125rem] leading-4.5 text-muted">{detail}</p>
    </li>
  );
}
