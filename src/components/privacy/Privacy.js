"use client";

import { useState } from "react";
import { SheetScreen } from "@/components/layout/SheetScreen";
import { TopBar } from "@/components/layout/TopBar";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { useAuth } from "@/hooks/useAuth";
import { useDeleteData } from "@/hooks/useDeleteData";
import { DeleteSheet } from "./DeleteSheet";

// Keep this true. When the app starts saving or sending something new, add it here.
const parts = [
  {
    icon: "lock",
    title: "Only on your phone",
    points: [
      "Where you are, and your prayer times. Hallaly works them out on the phone.",
      "How you like to read: fonts, sizes and colours.",
      "Without an account: your deeds, fasts, Qur'an progress and everything you save.",
    ],
  },
  {
    icon: "shield",
    title: "Kept with your account",
    points: [
      "Your email, name and picture from Google, and the username you choose.",
      "Your quiz answers and points.",
      "Your deeds, fasts, Qur'an progress, memorization, tasbih and saved items, so you find them again on another phone. Other people can't see them, and our admin pages don't show them.",
    ],
  },
  {
    icon: "people",
    title: "What other people see",
    points: [
      "Your username and total points on the leaderboard. The total includes points for deeds and reading, but never says which ones.",
      "Your name and points in a quiz room, for the players in it.",
    ],
  },
  {
    icon: "chart",
    title: "What we count",
    points: [
      "How many people visit, which pages are opened and how many quizzes are played. We count with a random number, without your name or email.",
      "A guest who plays has their name and points saved with a random number too.",
    ],
  },
  {
    icon: "bell",
    title: "If you turn on reminders",
    points: [
      "Your phone sends us the times of your reminders and an address to send them to, never your place. Prayer times can hint at which part of the world you are in.",
    ],
  },
  {
    icon: "swap",
    title: "Who helps us",
    points: [
      "Supabase keeps the database, and Vercel runs the website.",
      "Google signs you in. Reminders travel through the maker of your browser or phone, such as Google or Apple.",
      "Recitation comes from AlQuran Cloud.",
      "When you recite for a check, your browser may send the sound to its maker to turn it into words. We never receive or keep it.",
    ],
  },
];

export function Privacy() {
  const { isGuest, isLoading } = useAuth();
  const [isAsking, setIsAsking] = useState(false);
  const deletion = useDeleteData(isGuest);

  return (
    <SheetScreen
      className="gap-3.5 pt-8 pb-10"
      art={<div className="absolute inset-0 bg-star-tiles opacity-40" />}
      header={
        <div className="w-full pt-6 pb-8 text-center">
          <TopBar title="Privacy" href="/menu" />
          <p className="mx-auto mt-5 max-w-80 font-heading text-xl leading-7.5 font-medium text-balance">
            Your worship is between you and Allah.
          </p>
          <p className="mt-2 text-sm text-mint">No ads, and we never sell anything about you.</p>
        </div>
      }
    >
      {parts.map(({ icon, title, points }) => (
        <section key={title} className="rounded-3xl border border-mist p-4.5">
          <h2 className="flex items-center gap-3 font-heading text-lg font-medium">
            <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-mist/70 text-night">
              <Icon name={icon} className="size-5" />
            </span>
            {title}
          </h2>
          <ul className="mt-3 space-y-2.5 text-[0.9375rem] leading-6">
            {points.map((point) => (
              <li key={point} className="flex gap-3">
                <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-gold" />
                {point}
              </li>
            ))}
          </ul>
        </section>
      ))}
      <section className="mt-3 rounded-3xl bg-tint-pink/50 p-4.5">
        <h2 className="font-heading text-lg font-medium">{isGuest ? "Delete my data" : "Delete my account"}</h2>
        <p className="mt-1 text-sm leading-5.5">
          {isGuest
            ? "Removes everything from this phone, and your name and points from the leaderboard."
            : "Removes your account and everything kept with it, straight away."}
        </p>
        <Button variant="danger" className="mt-4" disabled={isLoading} onClick={() => setIsAsking(true)}>
          {isGuest ? "Delete my data" : "Delete my account"}
        </Button>
      </section>
      <p className="mt-2 text-center text-xs text-muted">Last changed on 1 January 2027</p>
      <DeleteSheet isOpen={isAsking} onClose={() => setIsAsking(false)} isGuest={isGuest} deletion={deletion} />
    </SheetScreen>
  );
}
