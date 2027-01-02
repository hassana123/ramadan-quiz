"use client";

import Link from "next/link";
import { Avatar } from "@/components/ui/Avatar";
import { Icon } from "@/components/ui/Icon";
import { useAdminDays } from "@/hooks/useAdminDays";
import { useDisplayName } from "@/hooks/useDisplayName";
import { useOverview } from "@/hooks/useOverview";
import { usePlayers } from "@/hooks/usePlayers";
import { useToday } from "@/hooks/useToday";
import { getTasks } from "@/lib/adminTasks";
import { formatShortDate } from "@/lib/dates";
import { formatHijriDate, getCountdown } from "@/lib/hijri";
import { getRamadanDay } from "@/lib/ramadan";
import { Badge } from "./Badge";
import { DayChart } from "./DayChart";
import { LoadState } from "./LoadState";
import { OverviewStats } from "./OverviewStats";
import { PageHeader } from "./PageHeader";
import { Panel } from "./Panel";

const PLAYERS = [
  { key: "players", name: "Players", one: "player", many: "players", className: "bg-leaf-dark" },
];

const line =
  "flex min-h-14 items-center gap-3 rounded-xl py-1.5 focus-visible:outline-3 focus-visible:outline-star";

function Tasks({ tasks }) {
  if (tasks.length === 0) {
    return (
      <p className="flex items-center gap-3 text-sm">
        <Icon name="check" className="size-5 shrink-0 text-leaf-dark [stroke-width:2.6]" />
        All caught up. Nothing needs you right now.
      </p>
    );
  }
  return (
    <ul className="divide-y divide-line/20">
      {tasks.map(({ id, icon, title, text, href, action }) => (
        <li key={id} className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4 first:pt-0 last:pb-0">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-tint-gold text-coffee">
            <Icon name={icon} className="size-5" />
          </span>
          <div className="min-w-0 flex-1 basis-48">
            <p className="font-semibold">{title}</p>
            <p className="mt-0.5 text-sm leading-5 text-muted">{text}</p>
          </div>
          <Link
            href={href}
            className="grid min-h-11 place-items-center rounded-xl bg-leaf-dark px-5 text-sm font-bold text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-star max-sm:w-full"
          >
            {action}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function NextDays({ days, today }) {
  const from = Math.min((today ?? 1) - 1, days.length - 5);
  return (
    <ol className="divide-y divide-line/20">
      {days.slice(from, from + 5).map(({ day, title, isChosen }) => (
        <li key={day}>
          <Link href={`/admin/day?day=${day}`} className={line}>
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-mist text-sm font-semibold tabular-nums">
              {day}
            </span>
            <span className="min-w-0 flex-1 text-sm font-medium wrap-anywhere">{title}</span>
            {day === today && <Badge tone="waiting">Today</Badge>}
            <Badge tone={isChosen ? "good" : "plain"}>{isChosen ? "Chosen" : "Suggested"}</Badge>
          </Link>
        </li>
      ))}
    </ol>
  );
}

function NewPlayers() {
  const { status, players, reload } = usePlayers();
  if (status !== "ready") return <LoadState status={status} onRetry={reload} />;
  return (
    <ul className="divide-y divide-line/20">
      {players.slice(0, 5).map(({ id, username, joinedAt, points, isGuest }) => (
        <li key={id} className="flex min-h-14 items-center gap-3 py-1.5 text-sm">
          <Avatar name={username || "?"} className="size-9 text-sm" />
          <span className="min-w-0 flex-1">
            <span className="block truncate font-medium">{username || "No name yet"}</span>
            <span className="text-muted">
              {isGuest ? "Guest since" : "Joined"} {formatShortDate(joinedAt)}
            </span>
          </span>
          <span className="tabular-nums">{points.toLocaleString("en")} points</span>
        </li>
      ))}
    </ul>
  );
}

export function Overview() {
  const today = useToday();
  const name = useDisplayName();
  const { status, overview, reload } = useOverview();
  const admin = useAdminDays();
  const ramadanDay = today && getRamadanDay(today);

  return (
    <>
      <PageHeader
        title={name ? `Assalamu alaikum, ${name}` : "Assalamu alaikum"}
        text={today && `${formatShortDate(today)} · ${formatHijriDate(today)}`}
      />
      <div className="grid gap-4 md:gap-5 xl:grid-cols-3">
        <Panel title="What needs you" className="xl:col-span-3">
          {admin.status === "ready" ? (
            <Tasks tasks={getTasks(admin.days, ramadanDay, today && getCountdown(today))} />
          ) : (
            <LoadState status={admin.status} onRetry={admin.retry} />
          )}
        </Panel>

        {status === "ready" ? (
          <>
            <div className="xl:col-span-3">
              <OverviewStats overview={overview} />
            </div>
            <Panel
              title="People who played"
              text="A quiz each day, for the last 14 days. Guests are counted too."
              link={{ href: "/admin/activity", text: "See activity" }}
              className="xl:col-span-2"
            >
              <DayChart days={overview.days} lines={PLAYERS} />
            </Panel>
          </>
        ) : (
          <Panel title="Numbers" className="xl:col-span-2">
            <LoadState status={status} onRetry={reload} />
          </Panel>
        )}
        <Panel
          title={ramadanDay ? "Today and next" : "First quiz days"}
          link={{ href: "/admin/days", text: "See all" }}
        >
          {admin.status === "ready" ? (
            <NextDays days={admin.days} today={ramadanDay} />
          ) : (
            <LoadState status={admin.status} onRetry={admin.retry} />
          )}
        </Panel>
        {status === "ready" && (
          <Panel
            title="Newest players"
            link={{ href: "/admin/players", text: "See all" }}
            className="xl:col-span-3"
          >
            <NewPlayers />
          </Panel>
        )}
      </div>
    </>
  );
}
