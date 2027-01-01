"use client";

import { InstallSheet } from "@/components/install/InstallSheet";
import { SheetScreen } from "@/components/layout/SheetScreen";
import { Slideshow } from "@/components/ui/Slideshow";
import { useDisplayName } from "@/hooks/useDisplayName";
import { useInstall } from "@/hooks/useInstall";
import { usePoints } from "@/hooks/usePoints";
import { useOpenInvite } from "@/hooks/useRoomInvite";
import { useQuizResults } from "@/hooks/useQuizResults";
import { useToday } from "@/hooks/useToday";
import { getHadith } from "@/lib/hadith";
import { getWeek } from "@/lib/ramadan";
import { FeatureGrid } from "./FeatureGrid";
import { HadithCard } from "./HadithCard";
import { HomeHeader } from "./HomeHeader";
import { HOME_PHOTOS } from "./homePhotos";
import { QuizCard } from "./QuizCard";
import { TopPlayers } from "./TopPlayers";

export function Home() {
  useOpenInvite();
  const today = useToday();
  const name = useDisplayName();
  const points = usePoints();
  const install = useInstall({ opensByItself: true });
  const { completedDays } = useQuizResults();

  return (
    <SheetScreen
      hasNav
      className="gap-9 pt-8 pb-12"
      art={
        <div className="absolute inset-x-0 top-0 h-96">
          <Slideshow photos={HOME_PHOTOS} />
        </div>
      }
      header={
        <HomeHeader
          name={name}
          today={today}
          points={points.total}
          week={today ? getWeek(today, completedDays) : []}
        />
      }
    >
      <QuizCard />
      <FeatureGrid />
      <div className="min-h-55">{today && <HadithCard hadith={getHadith(today)} />}</div>
      <TopPlayers />
      <InstallSheet {...install.sheet} />
    </SheetScreen>
  );
}
