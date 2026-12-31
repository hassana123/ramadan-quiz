import { useId } from "react";
import { Icon } from "./Icon";

// <SelectField label="Level" value={level} onChange={...}><option>Easy</option></SelectField>
export function SelectField({ label, className, children, ...props }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block font-heading font-medium">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          className="h-14 w-full appearance-none truncate rounded-3xl border border-line bg-white pr-11 pl-4 text-base focus-visible:outline-2 focus-visible:outline-night"
          {...props}
        >
          {children}
        </select>
        <Icon name="down" className="pointer-events-none absolute top-4.5 right-4 size-5 text-muted" />
      </div>
    </div>
  );
}
