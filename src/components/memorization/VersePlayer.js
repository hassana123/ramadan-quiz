"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { useRepeatSettings } from "@/hooks/useRepeatSettings";
import { useVerseAudio } from "@/hooks/useVerseAudio";
import { RepeatSettings } from "./RepeatSettings";

function getMessage({ status, turn }, times) {
  if (status === "failed") return "Couldn't play. Check your internet.";
  if (status === "waiting") return "Your turn. Say it aloud.";
  if (status === "playing" && times !== 1) {
    return times === 0 ? `Playing, time ${turn}` : `Playing ${turn} of ${times}`;
  }
  return "Listen to the verse";
}

// isNew: the verse has just opened, so it may play by itself.
export function VersePlayer({ src, isNew }) {
  const [settings, changeSettings] = useRepeatSettings();
  const audio = useVerseAudio(settings, isNew && settings.autoPlay);
  const [isEditing, setIsEditing] = useState(false);
  const { times } = settings;

  return (
    <div className="flex items-center gap-3.5 rounded-[20px] border border-white/18 bg-white/12 px-4 py-3.5">
      <audio src={src} {...audio.audioProps} />
      <button
        type="button"
        aria-label={audio.isActive ? "Stop" : "Play verse"}
        onClick={audio.toggle}
        className="grid size-13 shrink-0 place-items-center rounded-full bg-star text-night focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <Icon name={audio.isActive ? "pause" : "play"} filled={!audio.isActive} />
      </button>
      <div className="min-w-0 flex-1">
        <p role="status" className="text-sm">
          {getMessage(audio, times)}
        </p>
        <div aria-hidden="true" className="mt-2.5 h-1.25 overflow-hidden rounded-full bg-white/25">
          <div className="h-full rounded-full bg-white" style={{ width: `${audio.progress * 100}%` }} />
        </div>
      </div>
      <button
        type="button"
        aria-label={`Repeat settings. Now ${times === 0 ? "until you stop" : `${times} times`}`}
        onClick={() => setIsEditing(true)}
        className="flex min-h-11 items-center gap-1.5 rounded-full border border-white/40 px-3 text-sm font-medium focus-visible:outline-3 focus-visible:outline-star"
      >
        <Icon name="repeat" className="size-5" />
        {times === 0 ? "∞" : `${times}×`}
      </button>
      <RepeatSettings
        isOpen={isEditing}
        onClose={() => setIsEditing(false)}
        settings={settings}
        onChange={changeSettings}
      />
    </div>
  );
}
