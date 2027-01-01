"use client";

import Link from "next/link";
import { BottomBar } from "@/components/layout/BottomBar";
import { NightScreen } from "@/components/layout/NightScreen";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Logo } from "@/components/ui/Logo";
import { useAdmin } from "@/hooks/useAdmin";
import { useAuth } from "@/hooks/useAuth";
import { IsAdminContext } from "./AdminOnly";
import { adminLinks } from "./adminLinks";
import { Sidebar } from "./Sidebar";

const messages = {
  loading: "Checking your account...",
  guest: "Sign in with your admin account to open this page.",
  denied: "This account isn't an admin.",
};

function Gate({ status }) {
  const { user, signInWithGoogle, signOut, canSignIn } = useAuth();
  return (
    <NightScreen className="items-center justify-center gap-6 text-center">
      <Logo />
      <div>
        <p role="status">{messages[status]}</p>
        {status === "denied" && (
          <p className="mt-2 text-sm wrap-anywhere text-mint">You&apos;re signed in as {user.email}</p>
        )}
      </div>
      {status === "guest" && canSignIn && (
        <Button fullWidth onClick={signInWithGoogle}>
          Sign in with Google
        </Button>
      )}
      {status === "denied" && (
        <Button fullWidth onClick={signOut}>
          Use another account
        </Button>
      )}
      {status !== "loading" && (
        <Button variant="link" href="/home">
          Back to the app
        </Button>
      )}
    </NightScreen>
  );
}

// The frame around every admin page. Shows what's inside to admins only.
export function AdminShell({ children }) {
  const { status } = useAdmin();
  const isAdmin = status === "admin";
  // Next.js needs the layout to always include the page, so the page hides itself with AdminOnly.
  const page = <IsAdminContext value={isAdmin}>{children}</IsAdminContext>;

  if (!isAdmin) {
    return (
      <>
        <Gate status={status} />
        {page}
      </>
    );
  }

  return (
    <div className="min-h-(--screen) flex-1 bg-desk [--nav-height:4.5rem] md:pl-24 md:[--nav-height:0px] lg:pl-64">
      <Sidebar />
      <header className="flex items-center justify-between bg-night px-4 py-2 text-white md:hidden">
        <span className="flex items-baseline gap-2">
          <Logo className="w-20" />
          <span className="text-xs font-medium text-star">Admin</span>
        </span>
        <Link
          href="/home"
          className="flex min-h-11 items-center gap-2 text-sm focus-visible:outline-3 focus-visible:outline-star"
        >
          <Icon name="back" className="size-4.5" />
          Back to the app
        </Link>
      </header>
      <main className="flex w-full flex-col px-4 pt-6 pb-[calc(var(--nav-height)+1.5rem)] md:px-8 md:pt-9">
        {page}
      </main>
      <BottomBar label="Admin" items={adminLinks} className="md:hidden" />
    </div>
  );
}
