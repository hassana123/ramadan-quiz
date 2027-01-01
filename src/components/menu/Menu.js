"use client";

import Link from "next/link";
import { InstallSheet } from "@/components/install/InstallSheet";
import { MosqueArt } from "@/components/layout/MosqueArt";
import { NightScreen } from "@/components/layout/NightScreen";
import { TopBar } from "@/components/layout/TopBar";
import { PointsBadge } from "@/components/quiz/PointsBadge";
import { Avatar } from "@/components/ui/Avatar";
import { Icon } from "@/components/ui/Icon";
import { ShareSheet } from "@/components/ui/ShareSheet";
import { useAdmin } from "@/hooks/useAdmin";
import { useAuth } from "@/hooks/useAuth";
import { useCanSeeDuas } from "@/hooks/useCanSeeDuas";
import { useDisplayName } from "@/hooks/useDisplayName";
import { useInstall } from "@/hooks/useInstall";
import { usePoints } from "@/hooks/usePoints";
import { useShare } from "@/hooks/useShare";
import { getAppUrl } from "@/lib/share";

// Only shown to admins. Everyone else is also turned away on the page itself.
const adminLink = { name: "Admin", icon: "chart", href: "/admin" };
const duasLink = { name: "Duas", icon: "hands", href: "/duas" };

// The places that aren't on the bar at the bottom.
// Give a link an href when its screen is ready.
const links = [
  { name: "Prayer times", icon: "clock", href: "/prayers" },
  { name: "Qibla", icon: "compass", href: "/qibla" },
  { name: "Fasting", icon: "moon", href: "/fasting" },
  { name: "Ramadan quiz", icon: "calendar", href: "/quiz/ramadan" },
  { name: "Play with friends", icon: "people", href: "/rooms" },
  { name: "Badges", icon: "trophy", href: "/badges" },
  { name: "Memorization", icon: "bookmark", href: "/memorization" },
  { name: "Tasbih", icon: "beads", href: "/tasbih" },
  { name: "Daily deeds", icon: "heart", href: "/deeds" },
  { name: "Daily hadith", icon: "quote", href: "/hadith" },
  { name: "Reminders", icon: "bell", href: "/reminders" },
];

const row =
  "flex min-h-13 w-full items-center gap-4 border-b border-white/12 px-1 text-left focus-visible:outline-3 focus-visible:outline-star";

function RowContent({ icon, name, isReady = true }) {
  return (
    <>
      <Icon name={icon} className="size-6 text-star" />
      <span className="flex-1">{name}</span>
      {isReady ? (
        <Icon name="right" className="size-5 text-mist" />
      ) : (
        <span className="text-xs text-mint">Coming soon</span>
      )}
    </>
  );
}

export function Menu() {
  const { user, isGuest, signOut } = useAuth();
  const { isAdmin } = useAdmin();
  const canSeeDuas = useCanSeeDuas();
  const name = useDisplayName();
  const points = usePoints();
  const share = useShare();
  const install = useInstall();

  function invite() {
    share.open({
      heading: "Invite friends",
      title: "Hallaly",
      text: "Join me on Hallaly for a daily Islamic quiz.",
      url: getAppUrl(),
    });
  }

  return (
    <NightScreen hasNav className="pt-6 pb-44 font-heading" art={<MosqueArt />}>
      <TopBar title="More">
        <PointsBadge points={points.total} />
      </TopBar>

      <div className="mt-6 flex min-h-16 items-center gap-4">
        <Avatar name={name || "Guest"} className="size-16 text-2xl" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[1.375rem] font-medium">{name || "Guest"}</p>
          <p className="text-sm font-light wrap-anywhere text-mint">
            {user ? user.email : isGuest && "Using Hallaly as a guest"}
          </p>
        </div>
        <Link
          href="/username"
          aria-label="Change name"
          className="grid size-11 place-items-center rounded-full focus-visible:outline-3 focus-visible:outline-star"
        >
          <Icon name="pencil" />
        </Link>
      </div>

      {isGuest && (
        <div className="mt-5 flex items-center gap-4 rounded-[20px] border border-white/18 bg-white/12 p-4">
          <p className="flex-1 text-sm leading-5.5">
            Sign in to keep your points if you change phones.
          </p>
          <Link
            href="/?signin=1"
            className="grid min-h-12 place-items-center rounded-2xl bg-white px-5 font-sans text-sm font-bold text-night uppercase focus-visible:outline-3 focus-visible:outline-star"
          >
            Sign in
          </Link>
        </div>
      )}

      <nav aria-label="More" className="mt-5">
        {[...links, ...(canSeeDuas ? [duasLink] : []), ...(isAdmin ? [adminLink] : [])].map(({ name: linkName, icon, href }) =>
          href ? (
            <Link key={linkName} href={href} className={row}>
              <RowContent icon={icon} name={linkName} />
            </Link>
          ) : (
            <p key={linkName} className={row}>
              <RowContent icon={icon} name={linkName} isReady={false} />
            </p>
          ),
        )}
        <button type="button" className={row} onClick={invite}>
          <RowContent icon="invite" name="Invite friends" />
        </button>
        {install.way && (
          <button type="button" className={row} onClick={install.open}>
            <RowContent icon="download" name="Get the app" />
          </button>
        )}
        <Link href="/privacy" className={row}>
          <RowContent icon="shield" name="Privacy" />
        </Link>
        {user && (
          <button type="button" className={row} onClick={signOut}>
            <RowContent icon="undo" name="Sign out" />
          </button>
        )}
      </nav>
      <ShareSheet {...share.sheet} />
      <InstallSheet {...install.sheet} />
    </NightScreen>
  );
}
