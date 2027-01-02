"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useRecitation } from "@/hooks/useRecitation";
import { STORAGE_KEYS } from "@/lib/storageKeys";
import { ReciteResult } from "./ReciteResult";
import { VersePlayer } from "./VersePlayer";
import { VoiceNotice } from "./VoiceNotice";

const problems = {
  "not-allowed": "Hallaly can't use your microphone. Allow it in your browser's settings, then try again.",
  "audio-capture": "We couldn't find a microphone on this device.",
  network: "Your browser needs the internet to hear you. Check it and try again.",
};
const OTHER_PROBLEM = "Your browser couldn't listen just now. Try again, or use Chrome, Edge or Safari.";

function Listening({ status, heard, total, onFinish }) {
  const isChecking = status === "checking";
  return (
    <div className="flex items-center gap-3.5 rounded-[20px] border border-star bg-white/12 px-4 py-3.5">
      <span className="grid size-13 shrink-0 place-items-center rounded-full bg-star text-night motion-safe:animate-pulse">
        <Icon name="mic" />
      </span>
      <div className="min-w-0 flex-1">
        <p role="status" className="text-sm font-medium">
          {isChecking ? "Checking..." : "Listening. Recite the verse."}
        </p>
        <p className="mt-0.5 text-sm text-mint tabular-nums">
          {total > 0 ? `${heard} of ${total} words` : "Take your time"}
        </p>
      </div>
      <Button variant="outline" disabled={isChecking} onClick={onFinish}>
        Done
      </Button>
    </div>
  );
}

// Everything to do with one verse's sound: listen to it, or recite it and see how it went.
export function VersePractice({ verse, src, tip }) {
  const recitation = useRecitation(verse);
  const [hasAgreed, setHasAgreed] = useLocalStorage(STORAGE_KEYS.hearsVoice, false);
  const [isAsking, setIsAsking] = useState(false);
  const [hasRecited, setHasRecited] = useState(false);
  const { status, result } = recitation;

  function recite() {
    setHasRecited(true); // so the verse doesn't play by itself again afterwards
    recitation.start();
  }

  function agree() {
    setHasAgreed(true);
    setIsAsking(false);
    recite();
  }

  if (status === "listening" || status === "checking") {
    return (
      <Listening
        status={status}
        heard={recitation.heard}
        total={result.length}
        onFinish={recitation.finish}
      />
    );
  }

  return (
    <div className="space-y-4">
      {status === "checked" ? (
        <ReciteResult
          verse={verse}
          result={result}
          onRetry={recitation.start}
          onClose={recitation.reset}
        />
      ) : (
        <>
          <VersePlayer src={src} isNew={!hasRecited} />
          {recitation.isSupported ? (
            <Button
              variant="outline"
              fullWidth
              icon={<Icon name="mic" className="size-5" />}
              onClick={() => (hasAgreed ? recite() : setIsAsking(true))}
            >
              Recite and check
            </Button>
          ) : (
            <p className="text-center text-sm">
              To recite aloud and be checked, open Hallaly in Chrome, Edge or Safari.
            </p>
          )}
          {status === "failed" && (
            <p role="alert" className="text-center text-sm leading-5.5">
              {problems[recitation.error] ?? OTHER_PROBLEM}
            </p>
          )}
          <p className="text-center text-sm leading-5.5 text-mint">{tip}</p>
        </>
      )}
      <VoiceNotice isOpen={isAsking} onClose={() => setIsAsking(false)} onAgree={agree} />
    </div>
  );
}
