import { cn } from "@/lib/cn";
import { AppNav } from "./AppNav";

// The full green screen behind the splash, welcome, quiz and results pages.
// art: decorations such as lanterns, stars or the mosque, drawn behind the content.
// hasNav: shows the app's bar at the bottom.
export function NightScreen({ art, className, hasNav = false, children }) {
  return (
    <main
      className={cn(
        "relative isolate flex min-h-(--screen) flex-1 flex-col overflow-clip bg-night-sky text-white",
        hasNav && "[--nav-height:4.5rem]",
      )}
    >
      {art && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          {art}
        </div>
      )}
      <div className={cn("mx-auto flex w-full max-w-md flex-1 flex-col px-4 py-8", className)}>
        {children}
      </div>
      {hasNav && <div className="h-(--nav-height) shrink-0" />}
      {hasNav && <AppNav />}
    </main>
  );
}
