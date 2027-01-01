"use client";

import Link from "next/link";
import { InstallSheet } from "@/components/install/InstallSheet";
import { SheetScreen } from "@/components/layout/SheetScreen";
import { TopBar } from "@/components/layout/TopBar";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Switch } from "@/components/ui/Switch";
import { Toggle } from "@/components/ui/Toggle";
import { useInstall } from "@/hooks/useInstall";
import { useReminders } from "@/hooks/useReminders";
import { cn } from "@/lib/cn";
import { formatTime } from "@/lib/prayerTimes";
import { PRAYERS, REMINDER_DAYS, REMINDER_TEXTS, SUHOOR_MINUTES, USUAL } from "@/lib/reminders";

const suhoorOptions = SUHOOR_MINUTES.map((minutes) => ({ value: minutes, text: String(minutes) }));
const phoneZone = () => ({ zone: Intl.DateTimeFormat().resolvedOptions().timeZone });

// The next reminder, drawn the way it will look on the phone.
function Preview({ next, place }) {
  const { title, body } = next ? REMINDER_TEXTS[next.kind] : {};
  return (
    <div className="relative mx-auto w-full max-w-88 pt-5">
      <div aria-hidden="true" className="absolute inset-x-8 top-1 h-20 rounded-3xl bg-white/10" />
      <div aria-hidden="true" className="absolute inset-x-4 top-3 h-20 rounded-3xl bg-white/15" />
      <div className="relative flex min-h-22 items-center gap-3.5 rounded-3xl bg-white/95 p-4 text-ink shadow-[0_12px_30px_rgb(2_22_11/0.35)]">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-night text-star">
          <Icon name="bell" />
        </span>
        <div role="status" className="min-w-0 flex-1">
          <p className="flex items-baseline justify-between gap-2 text-xs text-muted">
            {next ? "Next reminder" : "Hallaly"}
            {next && <span className="tabular-nums">{formatTime(next.at, place ?? phoneZone())}</span>}
          </p>
          <p className="font-heading font-medium">{title ?? "No reminders yet"}</p>
          <p className="text-sm leading-5 text-muted">{body ?? "Choose the ones you want below."}</p>
        </div>
      </div>
    </div>
  );
}

function Row({ icon, title, detail, isOn, onChange, children }) {
  return (
    <section aria-label={title} className="border-b border-line/20 py-4 last:border-0">
      <div className="flex items-center gap-3.5">
        <span className={cn("grid size-11 shrink-0 place-items-center rounded-2xl", isOn ? "bg-tint-gold" : "bg-mist/60")}>
          <Icon name={icon} className="size-5.5" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-heading font-medium">{title}</h2>
          <p className="text-sm leading-5 text-muted">{detail}</p>
        </div>
        <Toggle label={title} isOn={isOn} onChange={onChange} />
      </div>
      {isOn && children && <div className="mt-3.5">{children}</div>}
    </section>
  );
}

function TimeField({ label, value, onChange }) {
  return (
    <label className="flex items-center justify-between gap-4 rounded-2xl bg-mist/50 py-1.5 pr-2 pl-4 text-sm font-medium">
      {label}
      <input
        type="time"
        value={value}
        onChange={(event) => event.target.value && onChange(event.target.value)}
        className="h-11 rounded-xl bg-white px-3 text-base focus-visible:outline-2 focus-visible:outline-night"
      />
    </label>
  );
}

function PrayerChips({ chosen, onChange }) {
  return (
    <div role="group" aria-label="Which prayers" className="grid grid-cols-5 gap-1.5">
      {PRAYERS.map(({ id, name }) => {
        const isOn = chosen.includes(id);
        return (
          <button
            key={id}
            type="button"
            aria-pressed={isOn}
            onClick={() => onChange(isOn ? chosen.filter((other) => other !== id) : [...chosen, id])}
            className={cn(
              "min-h-11 rounded-xl text-[0.8125rem] font-semibold transition focus-visible:outline-3 focus-visible:outline-star",
              isOn ? "bg-night text-white" : "bg-mist/60 text-night",
            )}
          >
            {name}
          </button>
        );
      })}
    </div>
  );
}

function Choices({ reminders, change, place }) {
  const { prayers, suhoor, quiz, quran } = reminders;
  return (
    <>
      {!place && (
        <Link
          href="/prayers"
          className="mb-2 flex items-center gap-3 rounded-2xl bg-tint-gold px-4 py-3 text-sm leading-5.5 focus-visible:outline-3 focus-visible:outline-star"
        >
          <Icon name="place" className="size-5 shrink-0" />
          <span className="flex-1">Set your place first, for prayer and suhoor reminders.</span>
          <Icon name="right" className="size-4.5 shrink-0" />
        </Link>
      )}
      {place && (
        <>
          <Row
            icon="clock"
            title="Prayers"
            detail={`When each one begins in ${place.name}`}
            isOn={prayers.length > 0}
            onChange={(isOn) => change({ prayers: isOn ? PRAYERS.map(({ id }) => id) : [] })}
          >
            <PrayerChips chosen={prayers} onChange={(next) => change({ prayers: next })} />
          </Row>
          <Row
            icon="moon"
            title="Suhoor"
            detail="In Ramadan, before Fajr"
            isOn={Boolean(suhoor)}
            onChange={(isOn) => change({ suhoor: isOn ? USUAL.suhoor : null })}
          >
            <p className="mb-2 text-sm font-medium">Minutes before Fajr</p>
            <Switch
              label="Minutes before Fajr"
              tone="page"
              options={suhoorOptions}
              value={suhoor}
              onChange={(minutes) => change({ suhoor: minutes })}
            />
          </Row>
        </>
      )}
      <Row
        icon="quiz"
        title="Daily quiz"
        detail="So you don't lose your streak"
        isOn={Boolean(quiz)}
        onChange={(isOn) => change({ quiz: isOn ? USUAL.quiz : null })}
      >
        <TimeField label="Every day at" value={quiz} onChange={(time) => change({ quiz: time })} />
      </Row>
      <Row
        icon="memory"
        title="Qur'an"
        detail="A few pages, at a quiet time"
        isOn={Boolean(quran)}
        onChange={(isOn) => change({ quran: isOn ? USUAL.quran : null })}
      >
        <TimeField label="Every day at" value={quran} onChange={(time) => change({ quran: time })} />
      </Row>
      <p className="mt-4 px-1 text-sm leading-5.5 text-muted">
        Open Hallaly at least once every {REMINDER_DAYS} days, and the reminders carry on. They can come a minute or two late.
      </p>
    </>
  );
}

const messages = {
  "not-set-up": "Reminders aren't ready yet. They're coming soon, in sha' Allah.",
  unsupported: "This browser can't show reminders. Try Chrome, or add Hallaly to your home screen.",
  blocked: "Your phone isn't letting Hallaly send notifications. Allow them for Hallaly in your phone's or browser's settings, then come back.",
};

// An iPhone only shows reminders from apps on its home screen.
function Problem({ status }) {
  const install = useInstall();
  const needsApp = status === "unsupported" && install.way;
  return (
    <div className="my-auto flex flex-col items-center pb-16 text-center">
      <Icon name="bell" className="size-12 text-leaf-dark" />
      <p className="mt-4 max-w-76 leading-6.5 text-balance">
        {needsApp ? "Put Hallaly on your home screen first. Then open it from there to turn on reminders." : messages[status]}
      </p>
      {needsApp && (
        <Button variant="dark" className="mt-6" onClick={install.open}>
          Show me how
        </Button>
      )}
      <InstallSheet {...install.sheet} />
    </div>
  );
}

export function Reminders() {
  const { status, prayers, reminders, next, change } = useReminders();
  return (
    <SheetScreen
      className="pt-7 pb-10"
      art={<div className="absolute inset-0 bg-star-tiles opacity-40" />}
      header={
        <div className="w-full pt-6 pb-8">
          <TopBar title="Reminders" />
          <Preview next={next} place={prayers.place} />
        </div>
      }
    >
      {status === "ready" && <Choices reminders={reminders} change={change} place={prayers.place} />}
      {status !== "ready" && status !== "loading" && <Problem status={status} />}
    </SheetScreen>
  );
}
