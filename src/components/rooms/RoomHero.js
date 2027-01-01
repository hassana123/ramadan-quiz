import { Lantern } from "@/components/deeds/Lantern";
import { Avatar } from "@/components/ui/Avatar";
import { cn } from "@/lib/cn";

// Friends sitting around one light. Only a picture: they aren't real players.
const friends = [
  { name: "Maryam", place: "left-[6%] top-16 size-14 text-xl", delay: "0s" },
  { name: "Bilal", place: "left-[24%] top-30 size-16 text-2xl", delay: "-2s" },
  { name: "Zayd", place: "right-[24%] top-30 size-16 text-2xl", delay: "-4s" },
  { name: "Hafsa", place: "right-[6%] top-16 size-14 text-xl", delay: "-1s" },
];

export function RoomHero() {
  return (
    <div aria-hidden="true" className="relative mx-auto h-48 w-full max-w-88">
      <div className="absolute top-0 left-1/2 h-6 w-px bg-white/40" />
      <div className="absolute inset-x-0 top-4 flex justify-center">
        <Lantern isLit className="h-30 w-auto origin-top motion-safe:animate-sway" />
      </div>
      {friends.map(({ name, place, delay }) => (
        <span
          key={name}
          className={cn("absolute motion-safe:animate-float", place)}
          style={{ animationDelay: delay }}
        >
          <Avatar name={name} className="size-full border-3 border-night shadow-[0_0_0_2px_var(--color-star)]" />
        </span>
      ))}
    </div>
  );
}
