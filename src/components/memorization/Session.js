"use client";

import { MosqueArt } from "@/components/layout/MosqueArt";
import { NightScreen } from "@/components/layout/NightScreen";
import { TopBar } from "@/components/layout/TopBar";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Pager } from "@/components/ui/Pager";
import { useMemorizeSession } from "@/hooks/useMemorizeSession";
import { useQueryParam } from "@/hooks/useQueryParam";
import { useSurahTexts } from "@/hooks/useSurahTexts";
import { useAuth } from "@/hooks/useAuth";
import { useToday } from "@/hooks/useToday";
import { TIPS } from "@/lib/memorization";
import { getSurah } from "@/lib/quran";
import { getVerseAudioUrl } from "@/services/quranText";
import { VerseCard } from "./VerseCard";
import { VersePractice } from "./VersePractice";
import { VerseProgress } from "./VerseProgress";

const HOME = "/memorization";

function SessionScreen({ title, children }) {
  return (
    <NightScreen className="gap-6 pt-6" art={<MosqueArt />}>
      <TopBar title={title} href={HOME} icon="cross" label="End session" />
      {children}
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
      <div className="flex flex-col items-center gap-4">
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
      <VerseCard
        key={`card-${session.verse}`}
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
      <div className="mt-auto flex flex-col items-center gap-4 pt-2">
        <Button fullWidth onClick={session.know}>
          I know this verse
        </Button>
        <Button variant="link" onClick={session.practise}>
          {session.level === 0 ? "Hide some words" : "Practise again"}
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
