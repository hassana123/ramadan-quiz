// How a verse is played while memorizing. times 0 = keep going until stopped.
// autoPlay: a verse plays by itself when it opens.
export const DEFAULT_REPEAT = { times: 3, pause: "none", speed: 1, autoPlay: true };

export const MOST_TIMES = 30;

export const PAUSES = [
  { value: "none", text: "None" },
  { value: "short", text: "3 sec" },
  { value: "verse", text: "My turn" },
];

export const AUTO_PLAY = [
  { value: true, text: "By itself" },
  { value: false, text: "When I press play" },
];

export const SPEEDS = [
  { value: 0.75, text: "Slow" },
  { value: 1, text: "Normal" },
  { value: 1.25, text: "Fast" },
];

const SHORT_PAUSE = 3000;

// The quiet time before the verse plays again, in milliseconds.
// "verse" leaves as long as the verse itself, to say it aloud.
export function getPauseTime(pause, duration, speed) {
  if (pause === "short") return SHORT_PAUSE;
  return pause === "verse" ? (duration / speed) * 1000 : 0;
}

export function isLastPlay(played, times) {
  return times > 0 && played >= times;
}
