import Link from "next/link";
import { cn } from "@/lib/cn";

const raised = "min-h-16 rounded-3xl px-6 py-4 font-semibold uppercase shadow-[0_7px_0_var(--color-mist)]";
const flat = "min-h-11 rounded-xl px-5 py-3 font-bold";

const variants = {
  light: `${raised} bg-white text-ink-soft`,
  dark: `${raised} bg-night text-white`,
  leaf: `${flat} bg-leaf-dark text-white`,
  gold: `${flat} bg-gold text-ink-gold`,
  plain: `${flat} border border-line/50 bg-white text-sm text-ink hover:bg-mist/40`,
  danger: `${flat} bg-error text-white`,
  outline: `${flat} border border-white/40 text-white`,
  link: "min-h-11 px-2 font-medium uppercase underline underline-offset-4",
};

// <Button variant="dark" fullWidth onClick={save}>Proceed</Button>
// <Button variant="gold" href="/quiz">Start quiz</Button>
export function Button({
  variant = "light",
  fullWidth = false,
  isLoading = false,
  disabled = false,
  icon,
  href,
  className,
  children,
  ...props
}) {
  const classes = cn(
    "inline-flex items-center justify-center gap-3 text-center transition active:translate-y-0.5",
    "focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-star",
    "disabled:cursor-not-allowed disabled:opacity-60",
    variants[variant],
    fullWidth && "w-full",
    className,
  );

  if (href) {
    return (
      <Link href={href} className={classes} {...props}>
        {icon}
        {children}
      </Link>
    );
  }

  return (
    <button
      type="button"
      className={classes}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      {...props}
    >
      {icon}
      {children}
    </button>
  );
}
