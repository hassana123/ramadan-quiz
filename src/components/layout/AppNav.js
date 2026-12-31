"use client";

import { useRamadanQuiz } from "@/hooks/useRamadanQuiz";
import { BottomBar } from "./BottomBar";

const isExactly = (href) => (pathname) => pathname === href;

// The app's main places. In Ramadan the Quiz button opens the Ramadan quiz.
export function AppNav() {
  const { isOn: isRamadanOn } = useRamadanQuiz();
  const items = [
    { name: "Home", icon: "home", href: "/home", isOn: isExactly("/home") },
    {
      name: "Quiz",
      icon: "quiz",
      href: isRamadanOn ? "/quiz/ramadan" : "/quiz",
      isOn: (pathname) => pathname.startsWith("/quiz"),
    },
    { name: "Qur'an", icon: "memory", href: "/quran", isOn: isExactly("/quran") },
    { name: "Ranking", icon: "trophy", href: "/leaderboard", isOn: isExactly("/leaderboard") },
    { name: "More", icon: "menu", href: "/menu", isOn: isExactly("/menu") },
  ];
  return <BottomBar label="Main" items={items} />;
}
