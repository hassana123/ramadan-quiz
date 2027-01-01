"use client";

import { addDays } from "@/lib/dates";
import {
  addGuestDeeds,
  getWaiting,
  markSent,
  matchAccount,
  toRecord,
} from "@/lib/deedRecord";
import { getDeed } from "@/lib/deeds";
import { STORAGE_KEYS } from "@/lib/storageKeys";
import { getStreak } from "@/lib/streak";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { fetchDeeds, saveDeeds } from "@/services/deeds";
import { useAuth } from "./useAuth";
import { useLocalStorage } from "./useLocalStorage";
import { useToday } from "./useToday";

const NO_DAYS = [];
const NONE = {};
const SHOWN_DAYS = 7;

// Everything sent to the account waits its turn, so an older change never lands on a newer one.
let line = Promise.resolve();
function queue(task) {
  line = line.then(task).catch(() => {}); // offline: it stays waiting, and sync sends it later
  return line;
}

// The days whose deed is done, and the deeds people picked themselves.
// An account's deeds are saved with the account, with a copy here. A guest's are only here,
// and move to the account when they sign in.
export function useDeeds() {
  const today = useToday();
  const { user } = useAuth();
  const userId = user?.id;
  const [guestDays, setGuestDays] = useLocalStorage(STORAGE_KEYS.deeds, NO_DAYS);
  const [guestChoices, setGuestChoices] = useLocalStorage(STORAGE_KEYS.deedChoices, NONE);
  const [own, setOwn] = useLocalStorage(`${STORAGE_KEYS.deeds}:${userId ?? "nobody"}`, NONE);

  const guest = toRecord(guestDays, guestChoices);
  const record = userId ? addGuestDeeds(own, guest) : guest;
  const doneDays = Object.keys(record).filter((day) => record[day].isDone);

  let place = "device";
  if (userId) place = Object.keys(getWaiting(record)).length > 0 ? "waiting" : "account";

  function forgetGuestDay(day) {
    setGuestDays((saved) => saved.filter((item) => item !== day));
    setGuestChoices((saved) =>
      Object.fromEntries(Object.entries(saved).filter(([key]) => key !== day)),
    );
  }

  function save(day, deed) {
    if (userId) {
      setOwn((saved) => ({ ...saved, [day]: { ...deed, isWaiting: true } }));
      forgetGuestDay(day); // it belongs to the account now
      if (isSupabaseConfigured) {
        queue(async () => {
          await saveDeeds(userId, { [day]: deed });
          setOwn((saved) => markSent(saved, { [day]: deed }));
        });
      }
      return;
    }
    setGuestChoices((saved) => ({ ...saved, [day]: deed.id }));
    setGuestDays((saved) => {
      const others = saved.filter((item) => item !== day);
      return deed.isDone ? [...others, day] : others;
    });
  }

  // Brings the account's deeds here, adds the ones done as a guest, and sends what is waiting.
  const sync = (isCurrent) =>
    queue(async () => {
      const account = await fetchDeeds();
      if (!isCurrent()) return;
      let waiting = NONE;
      const isKept = setOwn((saved) => {
        const next = addGuestDeeds(matchAccount(saved, account), guest);
        waiting = getWaiting(next);
        return next;
      });
      if (!isKept) return; // the device is full, so leave everything as it was
      setGuestDays(NO_DAYS);
      setGuestChoices(NONE);
      if (Object.keys(waiting).length === 0) return;
      await saveDeeds(userId, waiting);
      setOwn((saved) => markSent(saved, waiting));
    });

  const describe = (day) => ({
    ...getDeed(day, record[day]?.id),
    day,
    isDone: Boolean(record[day]?.isDone),
    isToday: day === today,
  });

  return {
    doneDays,
    count: doneDays.length,
    streak: today ? getStreak(doneDays, today) : 0,
    place, // where they are saved: "device", "account", or "waiting" to reach the account
    // The last seven days, ending today.
    days: today
      ? Array.from({ length: SHOWN_DAYS }, (_, index) =>
          describe(addDays(today, index + 1 - SHOWN_DAYS)),
        )
      : [],
    choose: (day, id) => save(day, { id, isDone: Boolean(record[day]?.isDone) }),
    // Marks a deed as done, or not done. Its id is kept, so the day always shows what was done.
    toggle: ({ day, id, isDone }) => save(day, { id, isDone: !isDone }),
    sync,
  };
}
