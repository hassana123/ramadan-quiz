"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

// The buttons at the bottom of a phone screen. The page needs --nav-height of free space there.
// items: [{ name, icon, href, isOn(pathname) }]
export function BottomBar({ label, items, className = "max-w-md" }) {
  const pathname = usePathname();

  return (
    <nav
      aria-label={label}
      className={cn(
        "fixed inset-x-0 bottom-0 z-20 mx-auto rounded-t-3xl border-t border-line/20 bg-white px-2 pb-[env(safe-area-inset-bottom)] text-ink shadow-[0_-6px_24px_rgb(11_58_27/0.12)]",
        className,
      )}
    >
      <ul className="flex h-18 items-center">
        {items.map(({ name, icon, href, isOn }) => {
          const isCurrent = isOn(pathname);
          return (
            <li key={name} className="min-w-0 flex-1">
              <Link
                href={href}
                aria-current={isCurrent ? "page" : undefined}
                className="flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl focus-visible:outline-3 focus-visible:outline-star"
              >
                <span
                  className={cn(
                    "grid h-8 w-13 place-items-center rounded-full transition-colors",
                    isCurrent ? "bg-night text-star" : "text-muted",
                  )}
                >
                  <Icon name={icon} className="size-5.5" />
                </span>
                <span
                  className={cn(
                    "max-w-full truncate text-[0.6875rem] leading-none",
                    isCurrent ? "font-bold text-night" : "font-medium text-muted",
                  )}
                >
                  {name}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
