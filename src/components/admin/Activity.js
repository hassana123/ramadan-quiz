"use client";

import { useActivityTotals } from "@/hooks/useActivityTotals";
import { ACTIONS, PAGES } from "@/lib/activity";
import { ActionTable } from "./ActionTable";
import { DayChart } from "./DayChart";
import { LoadState } from "./LoadState";
import { PageHeader } from "./PageHeader";
import { Panel } from "./Panel";
import { Stat } from "./Stat";

const show = (number) => number.toLocaleString("en");
const LINES = [
  { key: "guests", name: "Guests", one: "guest", many: "guests", className: "bg-coin" },
  { key: "members", name: "Signed in", one: "signed in", many: "signed in", className: "bg-leaf-dark" },
];

function Totals({ activity: { days, week, guestPlayers, actions } }) {
  const today = days.at(-1);
  const yesterday = days.at(-2);
  const chose = actions.choose_guest?.guests ?? 0;

  return (
    <ul className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
      <Stat
        icon="eye"
        label="People today"
        value={show(today.guests + today.members)}
        detail={`${show(yesterday.guests + yesterday.members)} yesterday`}
      />
      <Stat
        icon="people"
        label="Guests this week"
        value={show(week.guests)}
        detail={`${show(week.members)} signed in`}
      />
      <Stat icon="play" label="Guests who played" value={show(guestPlayers)} detail="A quiz, in the last 7 days" />
      <Stat icon="right" label="Chose to be a guest" value={show(chose)} detail="On the welcome screen, in 7 days" />
    </ul>
  );
}

// What everyone does in the app, with or without an account. Only totals, never who.
export function Activity() {
  const { status, activity, reload } = useActivityTotals();

  return (
    <>
      <PageHeader
        title="Activity"
        text="Guests and signed-in people together. These are totals, so you can't see who did what. Your own visits aren't counted while you're signed in."
      />
      {status !== "ready" ? (
        <Panel>
          <LoadState status={status} onRetry={reload} />
        </Panel>
      ) : (
        <div className="grid gap-4 md:gap-5 xl:grid-cols-2">
          <div className="xl:col-span-2">
            <Totals activity={activity} />
          </div>
          <Panel
            title="People who opened the app"
            text="Each day, for the last 14 days."
            className="xl:col-span-2"
          >
            <DayChart days={activity.days} lines={LINES} />
          </Panel>
          <Panel title="What people did" text="In the last 7 days.">
            <ActionTable heading="Action" names={ACTIONS} rows={activity.actions} />
          </Panel>
          <Panel title="Pages people opened" text="In the last 7 days.">
            <ActionTable heading="Page" names={PAGES} rows={activity.actions} />
          </Panel>
          <p className="text-sm leading-5.5 text-muted xl:col-span-2">
            People are counted by device. Someone who uses two phones, or clears their browser,
            counts twice, so treat these as close estimates.
          </p>
        </div>
      )}
    </>
  );
}
