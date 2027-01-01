import logo from "@/assets/logo.svg";
import lanternsLeft from "@/assets/onboarding/lanterns-left.png";
import lanternsRight from "@/assets/onboarding/lanterns-right.png";
import mosque from "@/assets/onboarding/mosque.svg";
import { STARLIGHT, STARS } from "./sky";

const WIDTH = 1080;
const MARGIN = 110;
const WRITING_TOP = 330;
export const PICTURE_SIZES = [
  { value: "post", text: "Post", height: 1350 },
  { value: "story", text: "Story", height: 1920 },
];

async function loadImage(src) {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

function wrap(context, text, width) {
  const lines = [];
  let line = "";
  text.split(" ").forEach((word) => {
    const longer = line ? `${line} ${word}` : word;
    if (line && context.measureText(longer).width > width) {
      lines.push(line);
      line = word;
    } else {
      line = longer;
    }
  });
  return [...lines, line];
}

// Lines of about the same length look better than one short word at the end.
function balance(context, text, width) {
  const lines = wrap(context, text, width);
  let narrow = width;
  while (narrow > width / 2 && wrap(context, text, narrow - 20).length === lines.length) narrow -= 20;
  return wrap(context, text, narrow);
}

// Every piece of writing on the picture, from top to bottom, with its size and space above.
function layOut(context, { intro, arabic, text, detail, footnote }, size, fonts) {
  const parts = [
    { text: intro, font: `400 38px ${fonts.heading}`, step: 54, color: "mint", gap: 0 },
    { text: arabic, font: `400 ${size}px ${fonts.arabic}`, step: size * 1.75, color: "white", gap: 20, isArabic: true },
    { text, font: `500 ${arabic ? size * 0.72 : size}px ${fonts.heading}`, step: (arabic ? size * 0.72 : size) * 1.36, color: "white", gap: 30 },
    { text: detail, font: `400 40px ${fonts.heading}`, step: 60, color: "mint", gap: 36 },
    { text: footnote, font: `600 34px ${fonts.sans}`, step: 46, color: "star", gap: 44 },
  ].filter((part) => part.text);
  const blocks = parts.map((part) => {
    context.font = part.font;
    return { ...part, lines: balance(context, part.text, WIDTH - MARGIN * 2) };
  });
  const height = blocks.reduce((sum, { gap, lines, step }) => sum + gap + lines.length * step, 0);
  return { blocks, height };
}

function drawSky(context, sky, height, color) {
  const fade = context.createLinearGradient(0, 0, 0, height);
  fade.addColorStop(0, color(`${sky}-top`));
  fade.addColorStop(0.6, color(`${sky}-middle`));
  fade.addColorStop(0.92, color(`${sky}-low`));
  context.fillStyle = fade;
  context.fillRect(0, 0, WIDTH, height);

  context.fillStyle = color("white");
  // A star next to a letter looks like a full stop, so none are drawn behind the writing.
  const isClear = ({ x, y }) =>
    y * height < WRITING_TOP - 100 || Math.abs(x - 0.5) * WIDTH > WIDTH / 2 - MARGIN + 15;
  STARS.filter(isClear).forEach(({ x, y, size }, index) => {
    context.globalAlpha = STARLIGHT[sky] * (0.35 + (index % 4) * 0.15);
    context.beginPath();
    context.arc(x * WIDTH, y * height, size * 1.6, 0, Math.PI * 2);
    context.fill();
  });
  context.globalAlpha = 1;
}

// The logo and name at the foot of the picture, like a small trademark.
function drawMark(context, { icon, wordmark }, height) {
  const iconSize = 76;
  const nameHeight = 58;
  const nameWidth = (nameHeight * 158) / 48;
  const gap = 20;
  const left = (WIDTH - iconSize - gap - nameWidth) / 2;
  const middle = height - 92;
  context.drawImage(icon, left, middle - iconSize / 2, iconSize, iconSize);
  context.drawImage(wordmark, left + iconSize + gap, middle - nameHeight / 2, nameWidth, nameHeight);
}

// Draws a picture to share and returns it as a PNG file.
// picture: { name, label, intro, arabic, text, detail, footnote }. Only name, label and text are needed.
export async function makePicture(picture, { sky, size }) {
  const { height } = PICTURE_SIZES.find(({ value }) => value === size);
  const styles = getComputedStyle(document.body);
  const color = (name) => (name === "white" ? "#fff" : styles.getPropertyValue(`--color-${name}`));
  const arabic = styles.getPropertyValue("--font-amiri");
  const fonts = {
    arabic: `${arabic}, serif`,
    heading: `${styles.getPropertyValue("--font-lexend")}, ${arabic}, sans-serif`,
    sans: `${styles.getPropertyValue("--font-dm-sans")}, ${arabic}, sans-serif`,
  };

  const [icon, wordmark, ground, left, right] = await Promise.all([
    ...["/icons/icon-192x192.png", logo.src, mosque.src, lanternsLeft.src, lanternsRight.src].map(loadImage),
    document.fonts.load(`500 60px ${fonts.heading}`, "Aa ﷺ"),
    document.fonts.load(`400 40px ${fonts.heading}`, "Aa ﷺ"),
    document.fonts.load(`400 60px ${fonts.arabic}`, "ا"),
    document.fonts.load(`600 34px ${fonts.sans}`),
  ]);

  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = height;
  const context = canvas.getContext("2d");

  drawSky(context, sky, height, color);
  const groundHeight = (WIDTH * 206) / 430;
  context.drawImage(ground, 0, height - groundHeight, WIDTH, groundHeight);
  const shade = context.createLinearGradient(0, height - 300, 0, height);
  shade.addColorStop(0, "transparent");
  shade.addColorStop(0.75, color("hill-dark"));
  context.fillStyle = shade;
  context.fillRect(0, height - 300, WIDTH, 300);
  const lantern = 2;
  context.drawImage(left, 0, 0, left.width * lantern, left.height * lantern);
  context.drawImage(right, WIDTH - right.width * lantern, 0, right.width * lantern, right.height * lantern);

  // The biggest writing that still fits between the lanterns and the mosque.
  const top = WRITING_TOP;
  const space = height - top - 460;
  let letters = 92;
  let layout = layOut(context, picture, letters, fonts);
  while (layout.height > space && letters > 36) {
    letters -= 4;
    layout = layOut(context, picture, letters, fonts);
  }

  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillStyle = color("star");
  context.font = `700 32px ${fonts.sans}`;
  context.letterSpacing = "6px";
  let y = top + Math.max(0, (space - layout.height) / 2);
  context.fillText(picture.label.toUpperCase(), WIDTH / 2, y - 60);
  context.letterSpacing = "0px";
  layout.blocks.forEach(({ lines, font, step, color: name, gap, isArabic }) => {
    context.font = font;
    context.fillStyle = color(name);
    context.direction = isArabic ? "rtl" : "ltr";
    y += gap;
    lines.forEach((line) => {
      context.fillText(line, WIDTH / 2, y + step / 2);
      y += step;
    });
  });
  drawMark(context, { icon, wordmark }, height);

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  return new File([blob], `${picture.name}.png`, { type: "image/png" });
}
