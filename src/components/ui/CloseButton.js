import Link from "next/link";
import { Icon } from "./Icon";

const look =
  "grid size-11 shrink-0 place-items-center rounded-full border-2 border-white/35 focus-visible:outline-3 focus-visible:outline-star";

// The round button at the top left of a screen. Give it href or onClick.
// icon: "cross" to close, or "back".
export function CloseButton({ label = "Close", icon = "cross", href, ...props }) {
  const mark = <Icon name={icon} className="size-5 [stroke-width:2.2]" />;

  return href ? (
    <Link href={href} aria-label={label} className={look} {...props}>
      {mark}
    </Link>
  ) : (
    <button type="button" aria-label={label} className={look} {...props}>
      {mark}
    </button>
  );
}
