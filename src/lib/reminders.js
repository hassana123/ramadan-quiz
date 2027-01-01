import { addDays, toDateKey } from "./dates";
import { getPlaceDay, getPrayerDay, isRamadanDay, TIMES } from "./prayerTimes";

// Which reminders someone wants. It stays on the phone.
// prayers: ["fajr"]. suhoor: minutes before Fajr. quiz and quran: "20:00". null means off.
export const NO_REMINDERS = { prayers: [], suhoor: null, quiz: null, quran: null };

export const PRAYERS = TIMES.filter(({ isPrayer }) => isPrayer);
export const SUHOOR_MINUTES = [30, 45, 60, 90];
export const USUAL = { suhoor: 45, quiz: "20:00", quran: "17:00" };

// A phone without the app open for this long gets no more reminders.
export const REMINDER_DAYS = 30;

const prayerText = (name) => ({ title: `It's time for ${name}`, body: "Come to prayer.", path: "/prayers" });

// What each reminder says. The kinds are also listed in the database: see save_reminders.
export const REMINDER_TEXTS = {
  ...Object.fromEntries(PRAYERS.map(({ id, name }) => [id, prayerText(name)])),
  suhoor: { title: "Time for suhoor", body: "Eat something before Fajr. There is blessing in it.", path: "/prayers" },
  iftar: { title: "It's time for iftar", body: "Break your fast, and then it's Maghrib.", path: "/prayers" },
  quiz: { title: "Your quiz is waiting", body: "Ten questions, about five minutes.", path: "/quiz" },
  quran: { title: "A few pages of Qur'an?", body: "Carry on where you stopped.", path: "/quran/read" },
};

export const hasReminders = ({ prayers, suhoor, quiz, quran }) =>
  prayers.length > 0 || Boolean(suhoor || quiz || quran);

const MINUTE = 60_000;

// "20:00" on the phone's own clock.
function getClockTime(dateKey, clock) {
  const [year, month, day] = dateKey.split("-").map(Number);
  const [hour, minute] = clock.split(":").map(Number);
  return new Date(year, month - 1, day, hour, minute).getTime();
}

function getPrayerReminders(dateKey, { prayers, suhoor }, place, prayerSettings) {
  const times = getPrayerDay(dateKey, place, prayerSettings);
  const isRamadan = isRamadanDay(dateKey);
  const list = prayers.map((id) => ({
    kind: id === "maghrib" && isRamadan ? "iftar" : id,
    at: times[id],
  }));
  if (suhoor && isRamadan) list.push({ kind: "suhoor", at: times.fajr - suhoor * MINUTE });
  return list;
}

// Every reminder of the next days, the soonest first: [{ kind, at }] with at in milliseconds.
export function getReminderTimes({ reminders, place, prayerSettings, now, days = REMINDER_DAYS }) {
  const list = [];
  const today = toDateKey(new Date(now));
  const placeDay = place && getPlaceDay(now, place);
  for (let ahead = 0; ahead <= days; ahead += 1) {
    const day = addDays(today, ahead);
    if (reminders.quiz) list.push({ kind: "quiz", at: getClockTime(day, reminders.quiz) });
    if (reminders.quran) list.push({ kind: "quran", at: getClockTime(day, reminders.quran) });
    if (place) list.push(...getPrayerReminders(addDays(placeDay, ahead), reminders, place, prayerSettings));
  }
  return list.filter(({ at }) => at > now).sort((a, b) => a.at - b.at);
}
