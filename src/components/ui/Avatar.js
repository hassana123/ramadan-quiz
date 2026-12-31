import { cn } from "@/lib/cn";

const tints = ["bg-tint-gold", "bg-mist", "bg-tint-pink", "bg-tint-blue"];

// "Madelyn Dias" becomes "MD", and "Aisha" becomes "A".
function getInitials(name) {
  const words = name.trim().split(/\s+/);
  const picked = words.length > 1 ? [words[0], words.at(-1)] : words;
  return picked.map((word) => [...word][0] ?? "").join("").toUpperCase();
}

// The same name always gets the same colour. No photos are collected.
function getTint(name) {
  const sum = [...name].reduce((total, letter) => total + letter.codePointAt(0), 0);
  return tints[sum % tints.length];
}

export function Avatar({ name, className = "size-13 text-lg" }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid shrink-0 place-items-center rounded-full font-medium text-night",
        getTint(name),
        className,
      )}
    >
      {getInitials(name)}
    </span>
  );
}
