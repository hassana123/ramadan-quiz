import { RAMADAN_QUESTIONS } from "./quizRules";

// Question ids that are on more than one day: { "1.1": [3, 8] }
export function getRepeats(days) {
  const daysOf = {};
  days.forEach(({ day, questionIds }) =>
    questionIds.forEach((id) => {
      daysOf[id] = [...(daysOf[id] ?? []), day];
    }),
  );
  return Object.fromEntries(Object.entries(daysOf).filter(([, list]) => list.length > 1));
}

// What the admin should do next: [{ id, icon, title, text, href, action }]
// today: the Ramadan day, or null when it isn't Ramadan.
export function getTasks(days, today) {
  const tasks = [];
  const left = days.filter(({ day, isChosen }) => !isChosen && day > (today ?? 0));
  const repeats = Object.values(getRepeats(days));

  if (left.length > 0) {
    tasks.push({
      id: "choose",
      icon: "calendar",
      title:
        left.length === days.length
          ? "Choose your quiz days"
          : `${left.length} ${left.length === 1 ? "day" : "days"} left to choose`,
      text: `Each day has ${RAMADAN_QUESTIONS} suggested questions until you choose your own.`,
      href: `/admin/day?day=${left[0].day}`,
      action: `Choose day ${left[0].day}`,
    });
  }
  if (repeats.length > 0) {
    const [first, second] = repeats[0];
    tasks.push({
      id: "repeats",
      icon: "repeat",
      title: `${repeats.length} ${repeats.length === 1 ? "question is" : "questions are"} on more than one day`,
      text: `For example, day ${first} and day ${second} share a question.`,
      href: `/admin/day?day=${second}`,
      action: `Open day ${second}`,
    });
  }
  return tasks;
}
