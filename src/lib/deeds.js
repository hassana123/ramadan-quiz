import { toDayNumber } from "./dates";
import { getRamadanDay } from "./ramadan";
import { getAppUrl } from "./share";

export const POINTS_PER_DEED = 10;

// The deeds are ideas for kindness, not religious rulings. One comes up each day, in turn.
// Keep an id the same once it is used: people's finished deeds are saved with it.
// outsideRamadan: the title for the rest of the year, when it is different.
const DEEDS = [
  { id: "share-iftar", group: "giving", title: "Share iftar with someone", outsideRamadan: "Share a meal with someone", detail: "Invite a neighbour, send a plate next door, or give dates at the mosque.", start: "Put one extra portion aside while you cook." },
  { id: "help-home", group: "family", title: "Help at home", detail: "Cook, clean or tidy up before anyone asks.", start: "Pick the job nobody likes doing." },
  { id: "kind-message", group: "kindness", title: "Send a kind message", detail: "Thank someone, or ask how they are doing.", start: "Open your last ten chats and choose one person." },
  { id: "give-charity", group: "giving", title: "Give to charity", detail: "Any amount counts, even a small one.", start: "Choose a cause you already trust." },
  { id: "call-relative", group: "family", title: "Call a relative", detail: "Ring someone you haven't spoken to for a while.", start: "Five minutes is enough." },
  { id: "visit-sick", group: "community", title: "Check on someone who is ill", detail: "Visit, call, or ask what they need from the shop.", start: "Ask before you visit, and keep it short." },
  { id: "forgive", group: "self", title: "Let go of a grudge", detail: "Forgive someone in your heart, even if you never tell them.", start: "Think of one small thing, not the hardest one." },
  { id: "neighbour", group: "community", title: "Greet a neighbour", detail: "Say salam, learn their name, or offer some help.", start: "Look up from your phone on the way out." },
  { id: "water", group: "giving", title: "Give someone water", detail: "Fill a bottle for a worker, a guest or a passer-by.", start: "Carry one more bottle than you need." },
  { id: "parents", group: "family", title: "Do something for your parents", detail: "Run an errand, sit with them, or pray for them.", start: "Ask them: what can I take off your hands today?" },
  { id: "gentle-words", group: "self", title: "Keep your words gentle", detail: "Go through the day without shouting, mocking or complaining.", start: "When you feel angry, wait before you reply." },
  { id: "clear-path", group: "community", title: "Clear something from the path", detail: "Pick up litter or move something that could hurt someone.", start: "Start with your own street." },
  { id: "teach", group: "kindness", title: "Teach someone something", detail: "Share a skill, explain homework, or help with a phone.", start: "Let them do it while you guide." },
  { id: "clothes", group: "giving", title: "Give away good clothes", detail: "Choose something clean that you would still be happy to wear.", start: "Pick three things you haven't worn this year." },
  { id: "listen", group: "kindness", title: "Really listen to someone", detail: "Put your phone away and give them your full attention.", start: "Ask one more question before you give advice." },
  { id: "thank-worker", group: "kindness", title: "Thank someone who serves you", detail: "A driver, a cleaner, a cashier or a teacher.", start: "Say what they did well, not only thank you." },
  { id: "play-child", group: "family", title: "Give a child your time", detail: "Play, read a story, or let them help you cook.", start: "Let them choose what to do." },
  { id: "dua-others", group: "self", title: "Make dua for someone", detail: "Ask for good for a friend without telling them.", start: "Choose someone who is having a hard time." },
  { id: "mosque", group: "community", title: "Help at your mosque", detail: "Tidy the shelves, sweep, or help put out food.", start: "Ask someone there what needs doing." },
  { id: "debt", group: "self", title: "Return something you borrowed", detail: "A book, a tool, or money you owe.", start: "Look around your room for things that aren't yours." },
  { id: "elderly", group: "community", title: "Help an older person", detail: "Carry their bags, give up your seat, or keep them company.", start: "Offer first. They may not ask." },
  { id: "animals", group: "kindness", title: "Be kind to an animal", detail: "Put out water, or feed a hungry cat or bird.", start: "A shallow bowl in the shade is enough." },
  { id: "apologise", group: "self", title: "Say sorry", detail: "Apologise to someone you hurt, without making excuses.", start: "Start with: I was wrong to..." },
  { id: "make-peace", group: "family", title: "Bring two people closer", detail: "Pass on the good one said about the other.", start: "Share kind words only, never the complaints." },
  { id: "food-bank", group: "giving", title: "Give food to someone in need", detail: "Add a few extra things to your shopping and pass them on.", start: "Rice, oil and beans keep well." },
  { id: "new-person", group: "community", title: "Welcome someone new", detail: "Speak to someone sitting alone at school, work or the mosque.", start: "Smile, and tell them your name first." },
  { id: "less-screen", group: "self", title: "Take a break from your phone", detail: "Give the time you save to your family, or to the Qur'an.", start: "Leave it in another room for an hour." },
  { id: "compliment", group: "kindness", title: "Praise someone sincerely", detail: "Tell them about something good you noticed in them.", start: "Be specific, and mean it." },
  { id: "save-water", group: "self", title: "Waste nothing today", detail: "Finish your food, and turn off taps and lights.", start: "Take a small portion first." },
  { id: "job-help", group: "giving", title: "Support someone's work", detail: "Buy from a small seller, or tell others about their business.", start: "Leave them a good review." },
];

export const DEED_GROUPS = [
  { value: "all", text: "All" },
  { value: "kindness", text: "Kindness" },
  { value: "family", text: "Family" },
  { value: "giving", text: "Giving" },
  { value: "community", text: "Community" },
  { value: "self", text: "Myself" },
];

const getGroupName = (group) => DEED_GROUPS.find(({ value }) => value === group).text;

function describe({ outsideRamadan, title, ...deed }, dateKey) {
  return {
    ...deed,
    title: (!getRamadanDay(dateKey) && outsideRamadan) || title,
    groupName: getGroupName(deed.group),
  };
}

// The deed of a day: the one the person chose, or the app's idea. id can be missing.
export function getDeed(dateKey, id) {
  const chosen = DEEDS.find((deed) => deed.id === id);
  return describe(chosen ?? DEEDS[toDayNumber(dateKey) % DEEDS.length], dateKey);
}

export const getDeeds = (dateKey, group = "all") =>
  DEEDS.filter((deed) => group === "all" || deed.group === group).map((deed) => describe(deed, dateKey));

const GOALS = [1, 3, 7, 15, 30, 50, 75, 100];

// The next number of deeds to aim for. from: where its row of stars begins, so that later
// rows show only the new stars and never get too long.
export function getGoal(count) {
  const goal = GOALS.find((item) => item > count) ?? (Math.floor(count / 50) + 1) * 50;
  const from = goal > 30 ? Math.max(30, GOALS.filter((item) => item <= count).at(-1), goal - 50) : 0;
  return { goal, from, left: goal - count };
}

// What the share sheet sends for a deed. It shares the idea, and never says who did it.
export const getDeedShare = ({ title, detail }) => ({
  heading: "Share this idea",
  title: "A good deed for today",
  text: `A good deed for today: ${title}. ${detail}`,
  url: getAppUrl(),
  picture: { name: "hallaly-deed", label: "A good deed for today", text: title, detail },
});
