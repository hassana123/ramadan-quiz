import { Lantern } from "@/components/deeds/Lantern";
import { Button } from "@/components/ui/Button";
import { STARS } from "@/lib/sky";

const links = [
  { href: "/quiz", text: "Quiz" },
  { href: "/quran", text: "Qur'an" },
  { href: "/hadith", text: "Hadith" },
  { href: "/tasbih", text: "Tasbih" },
];

// Footprints that wander up the sand and stop. x and y are on the 400 by 300 drawing below.
const STEPS = 15;
const footprints = Array.from({ length: STEPS }, (_, index) => {
  const way = index / (STEPS - 1);
  const size = 1 - way * 0.72;
  const side = index % 2 === 0 ? -1 : 1;
  return {
    x: 200 + Math.sin(way * 5.2) * 74 * (1 - way * 0.45) + side * 7 * size,
    y: 292 - (1 - (1 - way) ** 1.7) * 172,
    size,
    turn: Math.cos(way * 5.2) * 38,
  };
});

function Footprints() {
  return footprints.map(({ x, y, size, turn }, index) => (
    <g
      key={index}
      transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(1)}) scale(${size.toFixed(2)})`}
      className="fill-black/45 motion-safe:animate-appear"
      style={{ animationDelay: `${0.5 + index * 0.16}s`, transformBox: "fill-box" }}
    >
      <ellipse cy="-3" rx="4" ry="6" />
      <ellipse cy="7" rx="3" ry="3.4" />
    </g>
  ));
}

// The sand stretches over any screen. The footprints keep their shape in the middle.
function Desert() {
  return (
    <div className="absolute inset-x-0 bottom-0 h-[52%] md:h-[42%]">
      <svg viewBox="0 0 400 300" preserveAspectRatio="none" className="absolute inset-0 size-full">
        <defs>
          <linearGradient id="sand-back" x2="0" y2="1">
            <stop stopColor="#a8742f" />
            <stop offset="1" stopColor="#4a3210" />
          </linearGradient>
          <linearGradient id="sand-front" x2="0" y2="1">
            <stop stopColor="#d99a45" />
            <stop offset=".55" stopColor="#6d4716" />
            <stop offset="1" stopColor="#2b1d08" />
          </linearGradient>
          <radialGradient id="lamplight" cx=".5" cy="0" r=".7">
            <stop stopColor="#ffe08a" stopOpacity=".75" />
            <stop offset="1" stopColor="#ffe08a" stopOpacity="0" />
          </radialGradient>
        </defs>
        <path d="M0 96C60 60 120 62 190 92s140 20 210-22v230H0z" fill="url(#sand-back)" />
        <path d="M0 150c70-44 150-46 220-26s120 16 180-10v186H0z" fill="url(#sand-front)" />
        <path d="M0 150c70-44 150-46 220-26s120 16 180-10v186H0z" fill="url(#lamplight)" />
      </svg>
      <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax meet" className="absolute inset-0 size-full max-md:hidden">
        <Footprints />
      </svg>
      <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 size-full md:hidden">
        <Footprints />
      </svg>
    </div>
  );
}

// For an address that doesn't exist: footprints that stop in the sand, and a lantern to go home by.
// Next.js sends it with every page, so it stays small and needs no code in the browser.
export function NotFound() {
  return (
    <main className="relative isolate flex min-h-(--screen) flex-1 flex-col overflow-clip bg-linear-to-b from-night-top via-night-middle via-45% to-night-low text-center text-white">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        {STARS.map(({ x, y, size }, index) => (
          <span
            key={index}
            className="absolute rounded-full bg-white/60 motion-safe:animate-twinkle"
            style={{
              left: `${x * 100}%`,
              top: `${y * 55}%`,
              width: size,
              height: size,
              animationDelay: `${(index % 7) * -0.9}s`,
            }}
          />
        ))}
        <Desert />
      </div>

      <div className="mx-auto flex w-full max-w-md flex-1 flex-col px-4 pb-7">
        <p className="sr-only">Error 404</p>
        <div
          aria-hidden="true"
          className="flex items-end justify-center gap-1 font-heading text-[clamp(7rem,38vw,10.5rem)] leading-[0.8] font-bold text-tint-gold drop-shadow-[0_6px_0_var(--color-coin-dark)] short:text-[7rem]"
        >
          <span>4</span>
          {/* The lantern is the zero. It hangs from the top of the screen. */}
          <span className="flex w-[0.68em] origin-top flex-col items-center motion-safe:animate-sway">
            <span className="h-[clamp(4rem,14vh,9rem)] w-0.5 bg-gold" />
            <Lantern isLit className="w-full" />
          </span>
          <span>4</span>
        </div>

        <h1 className="mt-7 font-heading text-[clamp(1.6rem,8vw,2.1rem)] leading-tight font-semibold text-balance short:mt-5">
          You&apos;ve wandered off the path
        </h1>
        <p className="mx-auto mt-2 max-w-76 leading-6 text-mint">
          This page has moved, or it was never here. Follow the light and we&apos;ll take you back.
        </p>

        <div className="mt-auto pt-40 short:pt-28">
          <Button variant="gold" fullWidth href="/home" className="min-h-15 rounded-3xl text-lg">
            Take me home
          </Button>
          <nav aria-label="Other pages" className="mt-4 grid grid-cols-4 gap-2">
            {links.map(({ href, text }) => (
              <Button
                key={href}
                variant="outline"
                href={href}
                className="rounded-2xl border-white/40 bg-black/35 px-1! text-sm"
              >
                {text}
              </Button>
            ))}
          </nav>
        </div>
      </div>
    </main>
  );
}
