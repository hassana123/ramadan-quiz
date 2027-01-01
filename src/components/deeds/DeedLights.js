import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { getGoal } from "@/lib/deeds";

const countLights = (number) => `${number} ${number === 1 ? "light" : "lights"}`;

// Where the deeds are kept. place comes from useDeeds.
const places = {
  device: "They stay on this device. Sign in to keep them.",
  account: "They're saved to your account, and their points count in your total.",
  waiting: "They will be saved to your account soon.",
};

// Every deed is a star. The empty ones show how close the next goal is.
export function DeedLights({ count, streak, place }) {
  const { goal, from, left } = getGoal(count);

  return (
    <section
      aria-label="Your lights"
      className="mt-10 rounded-[28px] border border-white/15 bg-hill-dark/75 px-5 py-5 text-center"
    >
      <p className="font-heading text-lg font-medium">
        {count === 0 ? "Your sky is waiting for its first light" : `${countLights(count)} so far`}
      </p>
      <div aria-hidden="true" className="mt-4 flex flex-wrap justify-center gap-2">
        {Array.from({ length: goal - from }, (_, index) => {
          const isLit = index < count - from;
          return (
            <Icon
              key={index}
              name="star"
              filled={isLit}
              className={cn("size-6", isLit ? "text-star motion-safe:animate-pop" : "text-white/35")}
            />
          );
        })}
      </div>
      <p className="mt-4 text-sm text-mint">
        {count === 0 ? "Do one good thing today to light it" : `${left} more to reach ${countLights(goal)}`}
        {streak > 1 && ` · ${streak} days in a row`}
      </p>
      <p className="mt-3 flex items-center justify-center gap-2 text-xs text-mint">
        <Icon name="lock" className="size-4 shrink-0" />
        Only you can see your deeds. {places[place]}
      </p>
    </section>
  );
}
