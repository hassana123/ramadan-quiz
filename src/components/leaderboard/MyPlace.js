import Link from "next/link";
import { PointsBadge } from "@/components/quiz/PointsBadge";
import { Avatar } from "@/components/ui/Avatar";

const SHOWN = 100; // the leaderboard lists the first 100 players

function getHint({ place, points }, players) {
  if (place === 1) return "You're in first place!";
  if (place > SHOWN) return "Keep going to reach the first 100";
  const next = players.filter((player) => player.points > points).at(-1);
  return `Next place: ${next.points.toLocaleString("en")}`;
}

// me: this player's row, or undefined.
// step: { hint, text, href }, what to do when they have no place yet.
export function MyPlace({ name, me, players, step }) {
  return (
    <section
      aria-label="Your place"
      className="flex items-center gap-3 rounded-[20px] bg-night px-4 py-4.5 text-white shadow-[0_7px_0_var(--color-mist)]"
    >
      {me && <strong className="min-w-6 text-center text-star">{me.place}</strong>}
      <Avatar name={name || "You"} className="size-13 text-lg max-[22.5rem]:hidden" />
      <div className="min-w-0 flex-1 text-left">
        <p className="truncate font-medium">{name ? `${name} (you)` : "You"}</p>
        <p className="text-sm text-mint">{me ? getHint(me, players) : step.hint}</p>
      </div>
      {me ? (
        <PointsBadge points={me.points} />
      ) : (
        <Link
          href={step.href}
          className="grid min-h-11 shrink-0 place-items-center rounded-full bg-gold px-5 text-sm font-bold text-ink-gold focus-visible:outline-3 focus-visible:outline-star"
        >
          {step.text}
        </Link>
      )}
    </section>
  );
}
