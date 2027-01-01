"use client";

import { playBead } from "@/lib/beadSound";
import { PROGRESS } from "@/lib/progress";
import { STORAGE_KEYS } from "@/lib/storageKeys";
import {
  AFTER_PRAYER,
  countOne,
  EMPTY_DAY,
  getPhrases,
  isDone,
  restart,
  undoOne,
} from "@/lib/tasbih";
import { useLocalStorage } from "./useLocalStorage";
import { useProgress } from "./useProgress";
import { useToday } from "./useToday";

// Counts dhikr. The counts start again from zero each day. The choice stays.
export function useTasbih() {
  const today = useToday();
  const [choice, setChoice] = useProgress(PROGRESS.dhikr);
  const [saved, setSaved] = useProgress(PROGRESS.dhikrToday);
  const [vibrates, setVibrates] = useLocalStorage(STORAGE_KEYS.vibrate, true);
  const [sounds, setSounds] = useLocalStorage(STORAGE_KEYS.beadSound, true);

  const phrases = getPhrases(choice);
  const fresh = (state) => (state.day === today ? state : { ...EMPTY_DAY, day: today });
  const update = (change) => setSaved((old) => change(fresh(old), phrases));
  const { current, counts, total } = fresh(saved);
  const phrase = phrases[current] ?? phrases[0];
  const canVibrate = Boolean(today) && "vibrate" in navigator; // iPhones can't

  function count() {
    const isLast = (counts[phrase.id] ?? 0) + 1 === phrase.target;
    if (canVibrate && vibrates) navigator.vibrate(isLast ? [40, 60, 40] : 15);
    if (sounds) playBead(isLast);
    update(countOne);
  }

  function choose(id) {
    setChoice((old) => ({ ...old, chosen: id }));
    setSaved((old) => ({ ...fresh(old), current: 0 }));
  }

  function addOwn({ name, target }) {
    const id = `own-${Date.now()}`;
    setChoice((old) => ({
      ...old,
      own: [...old.own, { id, name }],
      targets: { ...old.targets, [id]: target },
    }));
    choose(id);
  }

  function removeOwn(id) {
    if (choice.chosen === id) choose(AFTER_PRAYER.id);
    setChoice((old) => ({ ...old, own: old.own.filter((dhikr) => dhikr.id !== id) }));
  }

  return {
    chosen: phrases.length > 1 ? AFTER_PRAYER.id : phrase.id,
    own: choice.own,
    phrases: phrases.map((item) => ({
      ...item,
      counted: counts[item.id] ?? 0,
      isDone: isDone(counts, item),
    })),
    phrase,
    counted: counts[phrase.id] ?? 0,
    total,
    canVibrate,
    vibrates,
    sounds,
    count,
    choose,
    addOwn,
    removeOwn,
    setTarget: (target) =>
      setChoice((old) => ({ ...old, targets: { ...old.targets, [phrase.id]: target } })),
    goTo: (index) => setSaved((old) => ({ ...fresh(old), current: index })),
    undo: () => update(undoOne),
    restart: () => update(restart),
    toggleSound() {
      if (!sounds) playBead(); // lets them hear it
      setSounds(!sounds);
    },
    toggleVibrate: () => setVibrates(!vibrates),
  };
}
