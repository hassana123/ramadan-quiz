import { Avatar } from "@/components/ui/Avatar";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

// Everyone in the game, in one small row above the question. A tick shows who has answered.
export function RoomRivals({ players }) {
  return (
    <ul aria-label="Players" className="-mx-4 flex gap-1 overflow-x-auto px-4 pt-1 [scrollbar-width:none]">
      {players.map(({ name, points, is_me, is_here, has_answered }, index) => (
        <li
          key={`${name}-${index}`}
          className={cn("w-15 shrink-0 text-center first:ml-auto last:mr-auto", !is_here && "opacity-45")}
        >
          <span className="relative mx-auto block w-fit">
            <Avatar
              name={name}
              className={cn("size-10 border-2 text-sm", is_me ? "border-star" : "border-transparent")}
            />
            {has_answered && (
              <span className="absolute -right-1.5 -bottom-1 grid size-5 place-items-center rounded-full bg-leaf-dark motion-safe:animate-pop">
                <Icon name="check" className="size-3 [stroke-width:3.5]" />
              </span>
            )}
          </span>
          <span className="mt-1 block truncate text-[0.6875rem]">{is_me ? "You" : name}</span>
          <span className="sr-only">{has_answered ? "has answered" : "is thinking"}, </span>
          <strong className="block text-xs text-star tabular-nums">{points}</strong>
        </li>
      ))}
    </ul>
  );
}
