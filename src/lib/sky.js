// The sky follows the clock on the person's device. Its colours are in globals.css.
export const SKIES = [
  { value: "night", text: "Night" },
  { value: "dawn", text: "Dawn" },
  { value: "day", text: "Day" },
  { value: "dusk", text: "Dusk" },
];

export function getSky(hour) {
  if (hour >= 4 && hour < 7) return "dawn";
  if (hour >= 7 && hour < 16) return "day";
  if (hour >= 16 && hour < 20) return "dusk";
  return "night";
}

// How bright the stars are, 0 to 1.
export const STARLIGHT = { night: 1, dawn: 0.45, day: 0, dusk: 0.6 };

// 46 stars that look scattered but are always in the same place, so the page and the shared
// picture match. x and y go from 0 to 1. They stay high up, clear of most of the words.
export const STARS = Array.from({ length: 46 }, (_, index) => ({
  x: (index * 0.618034 + 0.13) % 1,
  y: ((index * index * 0.0731 + index * 0.317) % 1) * 0.4,
  size: 1 + ((index * 7) % 5) / 2.5,
}));
