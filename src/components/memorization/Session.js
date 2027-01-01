"use client";

import { useState } from "react";
import { MosqueArt } from "@/components/layout/MosqueArt";
import { NightScreen } from "@/components/layout/NightScreen";
import { TopBar } from "@/components/layout/TopBar";
import { ArabicTextSettings } from "@/components/quran/ArabicTextSettings";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Pager } from "@/components/ui/Pager";
import { SettingsSheet } from "@/components/ui/SettingsSheet";
import { useMemorizeSession } from "@/hooks/useMemorizeSession";
import { useQueryParam } from "@/hooks/useQueryParam";
import { useReaderSettings } from "@/hooks/useReaderSettings";
import { useSurahTexts } from "@/hooks/useSurahTexts";
import { useAuth } from "@/hooks/useAuth";
import { useToday } from "@/hooks/useToday";
import { TIPS } from "@/lib/memorization";
import { getSurah } from "@/lib/quran";
import { getArabicStyle } from "@/lib/reader";
import { getVerseAudioUrl } from "@/services/quranText";
import { LevelSteps } from "./LevelSteps";
import { VerseCard } from "./VerseCard";
import { VersePractice } from "./VersePractice";
import { VerseProgress } from "./VerseProgress";

const HIDE = ["Hide half", "Hide all", "Hide again"]; // what the button does at each level
const HOME = "/memorization";

// The size and font of the Arabic are the same as on the reading page.
function SessionScreen({ title, children }) {
  const [settings, changeSettings] = useReaderSettings();
  const [isEditing, setIsEditing] = useState(false);
  return (
    <NightScreen className="gap-5 pt-6 pb-0 short:gap-4 short:pt-4" art={<MosqueArt />}>
      <TopBar title={title} href={HOME} icon="cross" label="End session">
        <button
          type="button"
          aria-label="Text settings"
          onClick={() => setIsEditing(true)}
          className="grid size-11 place-items-center rounded-full border-2 border-white/35 font-medium focus-visible:outline-3 focus-visible:outline-star"
        >
          Aa
        </button>
      </TopBar>
      <div className="contents" style={getArabicStyle(settings)}>
        {children}
      </div>
      <SettingsSheet title="Text settings" isOpen={isEditing} onClose={() => setIsEditing(false)}>
        <ArabicTextSettings settings={settings} onChange={changeSettings} />
      </SettingsSheet>
    </NightScreen>
  );
}

function Message({ children, action }) {
  return (
    <div className="my-auto flex flex-col items-center gap-6 text-center">
      <p role="status">{children}</p>
      {action}
    </div>
  );
}

function Finished({ surah, session }) {
  const text = session.isSurahDone
    ? `You know all ${surah.verses} verses of ${surah.name}.`
    : `You've gone through ${session.verses.length} ${session.verses.length === 1 ? "verse" : "verses"} of ${surah.name}.`;

  return (
    <>
      <div className="my-auto flex flex-col items-center text-center">
        <span className="grid size-24 place-items-center rounded-full bg-star text-night">
          <Icon name="check" className="size-12 [stroke-width:2.6]" />
        </span>
        <h2 className="mt-6 font-heading text-[1.75rem] font-medium">Masha Allah!</h2>
        <p className="mt-3 leading-6">{text}</p>
      </div>
      <div className="flex flex-col items-center gap-4 pb-8">
        <Button fullWidth href={HOME}>
          Done
        </Button>
        <Button variant="link" onClick={session.restart}>
          Practise again
        </Button>
      </div>
    </>
  );
}

function Practice({ surah, isReview }) {
  const { status, texts, retry } = useSurahTexts([surah.number]);
  const session = useMemorizeSession(surah, isReview);

  if (status === "loading") return <Message>Getting the verses...</Message>;
  if (status === "failed") {
    return (
      <Message action={<Button onClick={retry}>Try again</Button>}>
        We couldn&apos;t load this surah. Check your internet and try again.
      </Message>
    );
  }
  if (session.isFinished) return <Finished surah={surah} session={session} />;

  const verse = texts[surah.number][session.verse - 1];

  return (
    <>
      <div>
        <VerseProgress
          verses={session.verses}
          position={session.position}
          isDone={session.isDone}
        />
        <div className="mt-4">
          <Pager
            unit="verse"
            text={`Verse ${session.verse} of ${surah.verses}`}
            options={session.verses.map(
              (verse) => `Verse ${verse}${session.learned.includes(verse) ? " ✓" : ""}`,
            )}
            position={session.position}
            onMove={session.goTo}
          />
        </div>
      </div>
      <LevelSteps level={session.level} onChange={session.setLevel} />
      <VerseCard
        key={`card-${session.verse}-${session.level}`}
        verse={verse}
        level={session.level}
        isRevealed={session.isRevealed}
        onToggleReveal={session.toggleReveal}
      />
      <VersePractice
        key={`practice-${session.verse}`}
        verse={verse.arabic}
        src={getVerseAudioUrl(surah.number, session.verse)}
        tip={TIPS[session.level]}
      />
      <div className="sticky bottom-0 -mx-4 mt-auto flex items-stretch gap-3 bg-linear-to-t from-night from-75% to-transparent px-4 pt-6 pb-6">
        <Button variant="outline" className="flex-1 bg-night" onClick={session.practise}>
          {HIDE[session.level]}
        </Button>
        <Button className="flex-1" onClick={session.know}>
          I know it
        </Button>
      </div>
    </>
  );
}

// The address says which surah: /memorization/session?surah=112 (add &review=1 to review it).
export function Session() {
  const today = useToday();
  const { isLoading } = useAuth(); // whose progress it is
  const surah = getSurah(Number(useQueryParam("surah")));
  const isReview = useQueryParam("review") === "1";

  if (!today || isLoading) return <SessionScreen title="Memorization" />;
  if (!surah) {
    return (
      <SessionScreen title="Memorization">
        <Message action={<Button href={HOME}>Choose a surah</Button>}>
          We couldn&apos;t find that surah.
        </Message>
      </SessionScreen>
    );
  }
  return (
    <SessionScreen title={surah.name}>
      <Practice surah={surah} isReview={isReview} />
    </SessionScreen>
  );
}
