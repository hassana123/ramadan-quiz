import Link from "next/link";
import { cn } from "@/lib/cn";

// A white box with a heading. link: { href, text }
export function Panel({ title, text, link, className, children }) {
  return (
    <section className={cn("min-w-0 rounded-3xl border border-line/20 bg-white p-4 md:p-6", className)}>
      {title && (
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="font-heading text-lg font-semibold">{title}</h2>
            {text && <p className="mt-0.5 text-sm text-muted">{text}</p>}
          </div>
          {link && (
            <Link
              href={link.href}
              className="-my-2 grid min-h-11 shrink-0 place-items-center text-sm font-semibold text-leaf-dark underline-offset-4 hover:underline focus-visible:outline-3 focus-visible:outline-star"
            >
              {link.text}
            </Link>
          )}
        </div>
      )}
      {children}
    </section>
  );
}
