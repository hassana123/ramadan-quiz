import { Icon } from "@/components/ui/Icon";

const show = (number) => number.toLocaleString("en");

function Stat({ icon, label, value, detail }) {
  return (
    <li className="rounded-3xl border border-line/20 bg-white p-4 md:p-5">
      <span className="grid size-10 place-items-center rounded-2xl bg-mist text-night">
        <Icon name={icon} className="size-5" />
      </span>
      <p className="mt-3 text-sm text-muted">{label}</p>
      <p className="font-heading text-[1.75rem] leading-9 font-semibold">{value}</p>
      <p className="mt-0.5 text-[0.8125rem] leading-4.5 text-muted">{detail}</p>
    </li>
  );
}

export function OverviewStats({ overview }) {
  const { days, week, accounts, newAccounts, named } = overview;
  const today = days.at(-1);
  const yesterday = days.at(-2);
  const nameless = accounts - named;

  return (
    <ul className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
      <Stat icon="play" label="Played today" value={show(today.players)} detail={`${show(yesterday.players)} yesterday`} />
      <Stat icon="calendar" label="Played this week" value={show(week.players)} detail={`${show(week.quizzes)} quizzes since Monday`} />
      <Stat
        icon="check"
        label="Right answers"
        value={week.answered > 0 ? `${Math.round((week.correct / week.answered) * 100)}%` : "–"}
        detail="Of this week's answers"
      />
      <Stat
        icon="people"
        label="Accounts"
        value={show(accounts)}
        detail={`${show(newAccounts)} new in 7 days${nameless > 0 ? `, ${show(nameless)} without a name` : ""}`}
      />
    </ul>
  );
}
