"use client";

import Link from "next/link";
import { ActivityIcon } from "@/components/ui/ActivityIcon";
import { useCanSeeDuas } from "@/hooks/useCanSeeDuas";

const DUAS = "/duas";
const features = [
  { name: "Prayer times", picture: "prayer", href: "/prayers" },
  { name: "Ramadan quiz", picture: "quiz", href: "/quiz/ramadan" },
  { name: "Qur'an", picture: "quran", href: "/quran" },
  { name: "Fasting", picture: "fasting", href: "/fasting" },
  { name: "Duas", picture: "dua", href: DUAS },
  { name: "Memorization", picture: "memorization", href: "/memorization" },
  { name: "Tasbih", picture: "tasbih", href: "/tasbih" },
  { name: "Qibla", picture: "qibla", href: "/qibla" },
  { name: "Daily deeds", picture: "deed", href: "/deeds" },
  { name: "Daily hadith", picture: "hadith", href: "/hadith" },
  { name: "With friends", picture: "friends", href: "/rooms" },
  { name: "Badges", picture: "badges", href: "/badges" },
];

// Shortcuts to everything in the app, small enough to see at once.
export function FeatureGrid() {
  const canSeeDuas = useCanSeeDuas();
  const shown = features.filter(({ href }) => href !== DUAS || canSeeDuas);
  return (
    <nav aria-label="Shortcuts">
      <ul className="grid grid-cols-4 gap-y-1 rounded-3xl border border-line/20 bg-white px-1 py-3 shadow-[0_8px_24px_rgb(11_58_27/0.06)]">
        {shown.map(({ name, picture, href }) => (
          <li key={name}>
            <Link
              href={href}
              className="group flex h-full flex-col items-center gap-1.5 rounded-2xl py-2 text-center text-[clamp(0.625rem,3.1vw,0.75rem)] leading-4 font-medium focus-visible:outline-3 focus-visible:outline-star"
            >
              <ActivityIcon name={picture} className="size-12 transition group-active:scale-95" />
              {name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
