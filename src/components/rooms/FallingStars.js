import { Icon } from "@/components/ui/Icon";

const COUNT = 16;

// Gold stars that fall once when someone wins. Hidden for people who prefer no movement.
export function FallingStars() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden">
      {Array.from({ length: COUNT }, (_, index) => (
        <span
          key={index}
          className="absolute top-0 animate-fall text-star"
          style={{ left: `${(index * 37 + 5) % 96}%`, animationDelay: `${(index % 8) * 0.22}s` }}
        >
          <Icon name="star" filled className={index % 3 === 0 ? "size-6" : "size-4"} />
        </span>
      ))}
    </div>
  );
}
