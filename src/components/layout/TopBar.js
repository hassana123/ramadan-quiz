import { CloseButton } from "@/components/ui/CloseButton";

// The row at the top of a screen: a round button, the title, and anything on the right.
export function TopBar({ title, href = "/home", icon = "back", label = "Back", children }) {
  return (
    <header className="grid w-full grid-cols-[1fr_auto_1fr] items-center gap-3 text-white">
      <CloseButton href={href} icon={icon} label={label} />
      <h1 className="font-heading text-[clamp(1.05rem,5vw,1.25rem)] font-medium">{title}</h1>
      <div className="justify-self-end">{children}</div>
    </header>
  );
}
