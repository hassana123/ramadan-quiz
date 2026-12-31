import Link from "next/link";
import { ActivityIcon } from "@/components/ui/ActivityIcon";

// Give a feature an href when its screen is ready.
const features = [
  { name: "Ramadan quiz", picture: "quiz", href: "/quiz/ramadan" },
  { name: "Memorization", picture: "memorization", href: "/memorization" },
  { name: "Tasbih", picture: "tasbih", href: "/tasbih" },
  { name: "Qur'an", picture: "quran", href: "/quran" },
];

const tile =
  "relative flex min-h-38 flex-col items-center justify-center gap-4 rounded-xl border border-line/20 bg-white p-3 text-center text-sm font-semibold uppercase";

export function FeatureGrid() {
  return (
    <ul className="grid grid-cols-2 gap-4.5">
      {features.map(({ name, picture, href }) => (
        <li key={name}>
          {href ? (
            <Link href={href} className={`${tile} focus-visible:outline-3 focus-visible:outline-star`}>
              <ActivityIcon name={picture} />
              {name}
            </Link>
          ) : (
            <div className={tile}>
              <ActivityIcon name={picture} />
              {name}
              <span className="absolute bottom-1.5 text-xs font-normal text-muted normal-case">
                Coming soon
              </span>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
