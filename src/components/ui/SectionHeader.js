import Link from "next/link";

// <SectionHeader title="Leaderboard" href="/leaderboard" />
export function SectionHeader({ title, href, linkText = "See all" }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <h2 className="font-heading text-xl font-medium">{title}</h2>
      {href && (
        <Link href={href} className="py-3 text-sm font-semibold text-link">
          {linkText}
          <span className="sr-only">: {title}</span>
        </Link>
      )}
    </div>
  );
}
