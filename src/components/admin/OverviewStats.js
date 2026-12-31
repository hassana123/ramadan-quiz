import { Stat } from "./Stat";

const show = (number) => number.toLocaleString("en");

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
