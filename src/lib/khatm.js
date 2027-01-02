import { addDays, formatShortDate, toDayNumber } from "./dates";
import { getHijriMonth, RAMADAN } from "./hijri";
import { PAGES, PRAYERS } from "./quran";

// A plan to finish the Qur'an before Eid. It is saved as
// { made: "2027-01-02", startsIn: "now" or "ramadan", finish: 604 }
// finish counts every page ever read, so a second reading ends at 1208. The dates are worked out
// each time, so they move when an admin moves Ramadan.

const getPage = (total) => ((total - 1) % PAGES) + 1;

// The Ramadan that a day is in, or the next one.
export function getPlanRamadan(dateKey) {
  let month = getHijriMonth(dateKey);
  while (month.month !== RAMADAN) month = getHijriMonth(month.next);
  return month;
}

export function makePlan({ today, startsIn, totalPages }) {
  return { made: today, startsIn, finish: (Math.floor(totalPages / PAGES) + 1) * PAGES };
}

// Shares pages over a number of parts. The sizes differ by one page at most.
function split(from, to, parts) {
  const edge = (index) => from + Math.ceil(((to - from) * index) / parts);
  return Array.from({ length: parts }, (_, index) => ({ from: edge(index), to: edge(index + 1) }));
}

const toRange = ({ from, to }) => ({ count: to - from, first: getPage(from + 1), last: getPage(to) });

// "Pages 21 to 40"
export function formatRange({ count, first, last }) {
  if (count === 0) return "No pages";
  return count === 1 ? `Page ${first}` : `Pages ${first} to ${last}`;
}

// Where someone is in their plan, or null without one. Missed pages are shared over the days left.
// pages: what was read on each day, { "2027-02-08": 20 }
// status: "waiting" (to start), "reading", "finished" or "over" (Eid came first)
export function getKhatm({ plan, today, pages }) {
  if (!plan) return null;
  const ramadan = getPlanRamadan(plan.made);
  const start = plan.startsIn === "ramadan" ? ramadan.start : plan.made;
  const end = addDays(ramadan.next, -1);
  const total = Object.values(pages).reduce((sum, count) => sum + count, 0);
  const readToday = pages[today] ?? 0;

  const isWaiting = today < start;
  const before = isWaiting ? total : total - readToday; // what today's share is worked out from
  const firstDay = isWaiting ? start : today;
  const daysLeft = toDayNumber(end) - toDayNumber(firstDay) + 1;
  const left = Math.max(0, plan.finish - before);
  const days = daysLeft > 0 ? split(before, Math.max(before, plan.finish), daysLeft) : [];

  let status = isWaiting ? "waiting" : "reading";
  if (total >= plan.finish) status = "finished";
  else if (daysLeft <= 0) status = "over";

  const pastDays = Math.max(0, toDayNumber(firstDay) - toDayNumber(start));
  return {
    status,
    start,
    end,
    eid: ramadan.next,
    pagesLeft: Math.max(0, plan.finish - total),
    daysLeft,
    day: isWaiting ? 0 : pastDays + 1,
    length: toDayNumber(end) - toDayNumber(start) + 1,
    perDay: left > 0 && days.length > 0 ? days[0].to - days[0].from : 0,
    isDoneToday: !isWaiting && days.length > 0 && total >= days[0].to,
    today: days.length > 0 ? toRange(days[0]) : null,
    // Today's pages after each prayer.
    prayers:
      days.length > 0
        ? split(days[0].from, days[0].to, PRAYERS.length).map((part, index) => ({
            name: PRAYERS[index],
            isDone: !isWaiting && total >= part.to,
            ...toRange(part),
          }))
        : [],
    past: Array.from({ length: status === "over" ? 0 : pastDays }, (_, index) => {
      const key = addDays(start, index);
      return { key, read: pages[key] ?? 0 };
    }),
    coming: days.map((range, index) => ({ key: addDays(firstDay, index), ...toRange(range) })),
  };
}

export function getKhatmMessage({ status, start, pagesLeft, daysLeft }) {
  if (status === "waiting") return `Your plan starts on ${formatShortDate(start)}. You can read ahead.`;
  const days = daysLeft === 1 ? "today" : `in ${daysLeft} days`;
  return `${pagesLeft} ${pagesLeft === 1 ? "page" : "pages"} to read ${days}, and you finish by Eid.`;
}
