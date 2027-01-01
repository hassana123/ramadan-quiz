import { Icon } from "@/components/ui/Icon";

// What the quiz is about: a Ramadan day with its title, or the topic someone chose.
// heading: { icon, label, title }. title is missing until it has loaded.
// children: something for the right side, such as the question's number.
export function RoundTitle({ heading: { icon, label, title }, children }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-star/40 bg-star/12 px-3.5 py-2 text-left">
      <Icon name={icon} className="size-6 shrink-0 text-star" />
      <p className="min-w-0 flex-1 font-heading leading-5.5">
        <span className="block text-xs text-star">{label}</span>
        {title && <span className="block text-[1.05rem] font-medium wrap-anywhere">{title}</span>}
      </p>
      {children}
    </div>
  );
}
