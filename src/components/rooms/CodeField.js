import { useId } from "react";
import { cn } from "@/lib/cn";
import { cleanRoomCode, ROOM_CODE_LENGTH } from "@/lib/rooms";

// Six boxes for a room code. It is one text field underneath, so pasting works.
export function CodeField({ value, error, onChange }) {
  const id = useId();

  return (
    <div>
      <label htmlFor={id} className="block text-center font-heading font-medium">
        Have a code?
      </label>
      <div className="group relative mt-3">
        <div aria-hidden="true" className="grid grid-cols-6 gap-2">
          {Array.from({ length: ROOM_CODE_LENGTH }, (_, index) => (
            <span
              key={index}
              className={cn(
                "grid h-14 place-items-center rounded-2xl border-2 font-heading text-2xl font-semibold",
                value[index] ? "border-white bg-white text-night" : "border-white/30 bg-night/50",
                index === Math.min(value.length, ROOM_CODE_LENGTH - 1) &&
                  "group-focus-within:border-star",
              )}
            >
              {value[index]}
            </span>
          ))}
        </div>
        <input
          id={id}
          value={value}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          enterKeyHint="go"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(event) => onChange(cleanRoomCode(event.target.value))}
          className="absolute inset-0 w-full cursor-text text-base opacity-0"
        />
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-3 text-center text-sm text-star">
          {error}
        </p>
      )}
    </div>
  );
}
