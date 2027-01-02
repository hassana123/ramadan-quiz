import { Lantern } from "@/components/deeds/Lantern";

const button =
  "flex min-h-15 w-full items-center justify-center rounded-3xl px-6 text-lg font-bold focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-star";

// For when a page breaks: a lantern that went out. It uses nothing that could break too, and both
// buttons load the app again from the start.
export function Crash() {
  return (
    <main className="flex min-h-(--screen) flex-1 flex-col items-center justify-center bg-linear-to-b from-night-top via-night-middle to-night-low px-6 pb-10 text-center text-white">
      <div aria-hidden="true" className="flex origin-top flex-col items-center motion-safe:animate-sway">
        <span className="h-[18vh] w-0.5 bg-white/40" />
        <Lantern className="w-24" />
      </div>
      <h1 className="mt-10 font-heading text-[clamp(1.6rem,8vw,2.1rem)] leading-tight font-semibold text-balance">
        The light went out for a moment
      </h1>
      <p className="mt-3 max-w-80 leading-6.5 text-mint">
        Something on this page broke. It&apos;s our fault, not yours, and what you saved is still here.
      </p>
      <div className="mt-9 w-full max-w-sm space-y-3">
        <button type="button" onClick={() => window.location.reload()} className={`${button} bg-gold text-ink-gold`}>
          Light it again
        </button>
        <a href="/home" className={`${button} border border-white/40`}>
          Take me home
        </a>
      </div>
    </main>
  );
}
