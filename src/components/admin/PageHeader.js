import Link from "next/link";
import { Icon } from "@/components/ui/Icon";

// The title of an admin page. back: { href, text }. Put buttons inside.
export function PageHeader({ title, text, back, children }) {
  return (
    <header className="mb-6">
      {back && (
        <Link
          href={back.href}
          className="-ml-1 mb-1 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-leaf-dark focus-visible:outline-3 focus-visible:outline-star"
        >
          <Icon name="left" className="size-4" />
          {back.text}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <h1 className="font-heading text-2xl font-semibold md:text-[1.75rem]">{title}</h1>
          {text && <p className="mt-1 max-w-2xl text-sm leading-5.5 text-muted">{text}</p>}
        </div>
        {children}
      </div>
    </header>
  );
}
