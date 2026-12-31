import blueMosqueInside from "@/assets/home/blue-mosque-inside.jpg";
import crescentNight from "@/assets/home/crescent-night.jpg";
import goldenDome from "@/assets/home/golden-dome.jpg";
import istanbulSunset from "@/assets/home/istanbul-sunset.jpg";
import madinah from "@/assets/home/madinah.jpg";
import makkah from "@/assets/home/makkah.jpg";
import mosque from "@/assets/home/mosque.jpg";

// The photos behind the home page's header, in order. Where they come from is in the README.
// focus: the part to keep in view, beside the greeting. shade: how much to darken the photo,
// 0 to 1, so the white text on it stays easy to read.
export const HOME_PHOTOS = [
  { src: mosque },
  { src: crescentNight, focus: "45% 20%" },
  { src: madinah, focus: "16% 20%", shade: 0.4 },
  { src: blueMosqueInside, focus: "50% 40%", shade: 0.45 },
  { src: makkah, focus: "34% 20%", shade: 0.6 },
  { src: goldenDome, focus: "55% 15%", shade: 0.1 },
  { src: istanbulSunset, focus: "0% 30%", shade: 0.35 },
];
