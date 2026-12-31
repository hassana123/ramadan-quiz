"use client";

import { useState } from "react";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { WeekStrip } from "@/components/home/WeekStrip";
import { NightScreen } from "@/components/layout/NightScreen";
import { SheetScreen } from "@/components/layout/SheetScreen";
import { LeaderboardRow } from "@/components/leaderboard/LeaderboardRow";
import { AnswerFeedback } from "@/components/quiz/AnswerFeedback";
import { PointsBadge } from "@/components/quiz/PointsBadge";
import { QuizOption } from "@/components/quiz/QuizOption";
import { StatTile } from "@/components/quiz/StatTile";
import { TimerRing } from "@/components/quiz/TimerRing";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CloseButton } from "@/components/ui/CloseButton";
import { Logo } from "@/components/ui/Logo";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { TextField } from "@/components/ui/TextField";
import { useAuth } from "@/hooks/useAuth";
import { useCountdown } from "@/hooks/useCountdown";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useShare } from "@/hooks/useShare";
import { ShareSheet } from "@/components/ui/ShareSheet";
import { getAppUrl } from "@/lib/share";
import { startOver } from "@/services/auth";
import { getUsernameError } from "@/lib/username";

const TIMER_SECONDS = 10;
const week = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((weekday, index) => ({
  key: weekday,
  weekday,
  day: index + 9,
  isDone: index < 3,
  isToday: index === 3,
}));

export function Gallery() {
  const { user, isLoading, canSignIn } = useAuth();
  const [chosen, setChosen] = useState(null);
  const { secondsLeft, restart } = useCountdown(TIMER_SECONDS, { running: chosen === null });
  const [name, setName] = useLocalStorage("hallaly:gallery-name", "");
  const share = useShare();

  const account = !canSignIn
    ? "Add the Supabase values to .env.local"
    : isLoading
      ? "Checking..."
      : user
        ? "Signed in"
        : "Guest";

  return (
    <>
      <NightScreen className="gap-6">
        <div className="flex items-center justify-between">
          <CloseButton onClick={() => setChosen(null)} label="Clear the answer" />
          <TimerRing secondsLeft={secondsLeft} totalSeconds={TIMER_SECONDS} />
          <PointsBadge points={1250} />
        </div>
        <h1 className="text-3xl">Shared components</h1>
        {["Idle option", "Right option", "Wrong option"].map((option, index) => (
          <QuizOption
            key={option}
            status={chosen !== index || index === 0 ? "idle" : index === 1 ? "correct" : "wrong"}
            onClick={() => setChosen(index)}
          >
            {option}
          </QuizOption>
        ))}
        <QuizOption status="selected">Selected option</QuizOption>
        {chosen > 0 && (
          <AnswerFeedback
            isCorrect={chosen === 1}
            points={10}
            correctAnswer="Right option"
            explanation="The explanation from your spreadsheet goes here."
          />
        )}
        <div className="flex justify-between">
          <Button variant="outline" onClick={() => { setChosen(null); restart(); }}>
            Restart
          </Button>
          <Button variant="leaf">Submit</Button>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {["Questions", "Correct", "Incorrect", "Streak"].map((label) => (
            <StatTile key={label} value={10} label={label} />
          ))}
        </div>
        <WeekStrip days={week} />
        <GoogleButton />
        <p className="text-center text-sm">Account: {account}</p>
        <Button variant="outline" onClick={startOver}>
          Start over on this device
        </Button>
      </NightScreen>

      <SheetScreen
        className="gap-6 pt-16 pb-10"
        header={<Logo className="mx-auto w-27" />}
      >
        <TextField
          label="Username"
          placeholder="Enter a unique name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          error={name ? getUsernameError(name) : null}
          hint="Saved on this device. Refresh to check."
        />
        <Button variant="dark" fullWidth>Proceed</Button>
        <Button variant="link">Skip</Button>
        <Card tone="coffee">
          <p className="text-sm">Today&apos;s quiz</p>
          <Button variant="gold" className="mt-3">Start quiz</Button>
        </Card>
        <Card tone="night">
          <p className="font-semibold">Hadith of the day</p>
          <Button
            variant="leaf"
            className="mt-3"
            onClick={() => share.open({ title: "Hallaly", text: "Hallaly", url: getAppUrl() })}
          >
            Share
          </Button>
          <ShareSheet {...share.sheet} />
        </Card>
        <SectionHeader title="Leaderboard" href="/" />
        <Card>
          <ol>
            <LeaderboardRow rank={1} name="Sample player" points={590} />
            <LeaderboardRow rank={2} name="Another player" points={540} isMe />
          </ol>
        </Card>
      </SheetScreen>
    </>
  );
}
