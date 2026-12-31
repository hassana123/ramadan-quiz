import { useId } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./Icon";

// <TextField label="Username" value={name} onChange={...} error={error} />
export function TextField({ label, error, hint, className, ...props }) {
  const id = useId();
  const message = error || hint;

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block font-heading font-medium">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? `${id}-message` : undefined}
        className={cn(
          "h-14 w-full rounded-3xl border bg-white px-4 text-base placeholder:text-line",
          "focus-visible:outline-2 focus-visible:outline-night",
          error ? "border-2 border-error" : "border-line",
        )}
        {...props}
      />
      {message && (
        <p
          id={`${id}-message`}
          role={error ? "alert" : undefined}
          className={cn("mt-2 flex items-center gap-2 text-sm", error ? "text-error" : "text-muted")}
        >
          {error && <Icon name="alert" className="size-5 shrink-0" />}
          {message}
        </p>
      )}
    </div>
  );
}
