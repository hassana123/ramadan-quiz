"use client";

import { Icon } from "@/components/ui/Icon";
import { useSavedQuran } from "@/hooks/useSavedQuran";

const texts = {
  ready: "Saves the whole Qur'an on your phone. About 1.5 MB.",
  saved: "The whole Qur'an is on your phone. Listening still needs internet.",
  failed: "It stopped halfway. Check your internet and try again.",
};

// Keeps the Qur'an on the phone, for when there is no internet.
export function OfflineCard() {
  const { status, share, save } = useSavedQuran();
  if (status === "checking" || status === "unavailable") return null;

  return (
    <section aria-label="Read without internet" className="flex items-center gap-4 rounded-3xl border border-mist p-4">
      <div className="min-w-0 flex-1">
        <h2 className="font-heading font-medium">Read without internet</h2>
        <p role="status" className="mt-0.5 text-sm leading-5.5 text-muted">
          {status === "saving" ? `Saving... ${Math.round(share * 100)}%` : texts[status]}
        </p>
      </div>
      {status === "saved" ? (
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-selected text-leaf-dark">
          <Icon name="check" className="size-6 [stroke-width:2.6]" />
        </span>
      ) : (
        <button
          type="button"
          aria-label="Save the Qur'an on this phone"
          disabled={status === "saving"}
          onClick={save}
          className="grid size-12 shrink-0 place-items-center rounded-full bg-night text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-star disabled:opacity-50"
        >
          <Icon name="download" />
        </button>
      )}
    </section>
  );
}
