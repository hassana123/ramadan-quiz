import { cn } from "@/lib/cn";
import { AppNav } from "./AppNav";

// A green header with a white sheet over it, as on "What should we call you?"
// art: decorations such as the lanterns, drawn behind the header and the sheet.
// hasNav: shows the app's bar at the bottom.
// paper: the colour of the sheet.
// className: spacing inside the sheet, which replaces the usual padding.
export function SheetScreen({ header, art, className = "pt-16 pb-10", hasNav = false, paper = "bg-page", children }) {
  return (
    <main
      className={cn(
        "relative isolate flex min-h-(--screen) flex-1 flex-col overflow-clip bg-night-sky",
        hasNav && "[--nav-height:4.5rem]",
      )}
    >
      {art && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          {art}
        </div>
      )}
      <div className="mx-auto grid min-h-32 w-full max-w-md place-items-center px-4 text-white">
        {header}
      </div>
      <div
        className={cn(
          "relative flex flex-1 flex-col rounded-t-[90px_76px] shadow-[0_-8px_0_var(--color-mist)]",
          paper,
        )}
      >
        <div className={cn("mx-auto flex w-full max-w-md flex-1 flex-col px-4", className)}>
          {children}
        </div>
        {hasNav && <div className="h-(--nav-height) shrink-0" />}
      </div>
      {hasNav && <AppNav />}
    </main>
  );
}
