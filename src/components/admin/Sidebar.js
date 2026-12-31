"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Avatar } from "@/components/ui/Avatar";
import { Icon } from "@/components/ui/Icon";
import { Logo } from "@/components/ui/Logo";
import { useDisplayName } from "@/hooks/useDisplayName";
import { useToday } from "@/hooks/useToday";
import { getCountdown } from "@/lib/hijri";
import { cn } from "@/lib/cn";
import { adminLinks } from "./adminLinks";

const row =
  "flex min-h-12 items-center gap-3.5 rounded-2xl px-3.5 text-[0.9375rem] transition-colors focus-visible:outline-3 focus-visible:outline-star max-lg:min-h-15 max-lg:flex-col max-lg:justify-center max-lg:gap-1 max-lg:px-1 max-lg:text-[0.6875rem]";

function Countdown() {
  const today = useToday();
  if (!today) return null;
  const { days, event } = getCountdown(today);
  return (
    <div className="rounded-2xl border border-white/15 bg-white/8 p-4 max-lg:hidden">
      <p className="text-sm text-mint">{event} starts in</p>
      <p className="mt-0.5 font-heading text-2xl font-semibold">
        {days} {days === 1 ? "day" : "days"}
      </p>
    </div>
  );
}

// Full width with words on laptops, and a narrow strip of icons on tablets. Phones use the bar.
export function Sidebar() {
  const pathname = usePathname();
  const name = useDisplayName();

  return (
    <aside className="fixed inset-y-0 left-0 z-20 hidden w-24 flex-col overflow-y-auto bg-night-sky p-3 text-white md:flex lg:w-64 lg:p-5">
      <Link
        href="/admin"
        className="mt-2 mb-8 rounded-lg px-1 focus-visible:outline-3 focus-visible:outline-star lg:px-2"
      >
        <Logo className="w-full lg:w-28" />
        <span className="mt-1.5 block text-xs font-medium tracking-wide text-star max-lg:text-center">
          Admin
        </span>
      </Link>
      <nav aria-label="Admin">
        <ul className="space-y-1.5">
          {adminLinks.map(({ name: linkName, icon, href, isOn }) => {
            const isCurrent = isOn(pathname);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={isCurrent ? "page" : undefined}
                  className={cn(
                    row,
                    isCurrent ? "bg-white font-semibold text-night" : "text-white/85 hover:bg-white/10",
                  )}
                >
                  <Icon name={icon} className="size-5.5 shrink-0" />
                  {linkName}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="mt-auto space-y-3 pt-8">
        <Countdown />
        <div className="flex items-center gap-3 px-2 max-lg:hidden">
          <Avatar name={name || "Admin"} className="size-9 text-sm" />
          <p className="min-w-0 flex-1 truncate text-sm font-medium">{name || "Admin"}</p>
        </div>
        <Link href="/home" className={cn(row, "text-white/85 hover:bg-white/10")}>
          <Icon name="back" className="size-5.5 shrink-0" />
          <span className="max-lg:hidden">Back to the app</span>
          <span className="lg:hidden">App</span>
        </Link>
      </div>
    </aside>
  );
}
