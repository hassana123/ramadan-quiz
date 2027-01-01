"use client";

import { useState } from "react";
import { getDuaGroup } from "@/lib/duas";
import { PROGRESS } from "@/lib/progress";
import { useProgress } from "./useProgress";

// Saying the duas of one group, one after another. Counts last until the page is left.
export function useDuaGroup(groupId) {
  const { duas } = getDuaGroup(groupId);
  const [place, setPlace] = useState(0); // as long as the list once every dua is done
  const [counts, setCounts] = useState({});
  const [savedIds, setSavedIds] = useProgress(PROGRESS.duas);
  const dua = duas[place] ?? null;
  const said = dua ? (counts[dua.id] ?? 0) : 0;

  return {
    duas,
    place,
    dua,
    said,
    isDone: ({ id, times }) => (counts[id] ?? 0) >= times,
    isSaved: Boolean(dua && savedIds.includes(dua.id)),
    goTo: setPlace,
    next: place < duas.length ? () => setPlace(place + 1) : undefined,
    back: place > 0 ? () => setPlace(place - 1) : undefined,
    say() {
      setCounts((old) => ({ ...old, [dua.id]: said + 1 }));
      navigator.vibrate?.(said + 1 >= dua.times ? 40 : 10);
      if (said + 1 >= dua.times) setPlace(place + 1);
    },
    startAgain() {
      setCounts({});
      setPlace(0);
    },
    toggleSaved: () =>
      setSavedIds((ids) =>
        ids.includes(dua.id) ? ids.filter((id) => id !== dua.id) : [...ids, dua.id],
      ),
  };
}
