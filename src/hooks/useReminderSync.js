"use client";

import { useEffect } from "react";
import { DEFAULT_PRAYER_SETTINGS, readPrayerSettings } from "@/lib/prayerTimes";
import { getReminderTimes, hasReminders, NO_REMINDERS } from "@/lib/reminders";
import { STORAGE_KEYS } from "@/lib/storageKeys";
import { areRemindersSetUp, getPermission, removeReminders, saveReminders } from "@/services/reminders";
import { useLocalStorage } from "./useLocalStorage";
import { useMoonDates } from "./useMoonDates";

const WAIT_MS = 1500; // several changes go together
const DAY = 86_400_000;

// Sends the next month of reminder times, after a change and once a day. It runs on every page,
// so reminders carry on for as long as someone opens Hallaly now and then.
export function useReminderSync() {
  const [reminders] = useLocalStorage(STORAGE_KEYS.reminders, NO_REMINDERS);
  const [place] = useLocalStorage(STORAGE_KEYS.prayerPlace, null);
  const [prayers] = useLocalStorage(STORAGE_KEYS.prayerSettings, DEFAULT_PRAYER_SETTINGS);
  const [sent, setSent] = useLocalStorage(STORAGE_KEYS.remindersSent, null); // { at, choices }

  const moon = useMoonDates(); // moves the reminders for suhoor and iftar

  const isWanted = hasReminders({ ...NO_REMINDERS, ...reminders });
  const choices = JSON.stringify([reminders, place, prayers, moon]);

  useEffect(() => {
    if (!areRemindersSetUp || (!isWanted && !sent)) return;
    if (isWanted && getPermission() !== "granted") return;
    if (isWanted && sent?.choices === choices && Date.now() - sent.at < DAY) return;

    const timer = setTimeout(async () => {
      try {
        if (isWanted) {
          const [wanted, where, how] = JSON.parse(choices);
          await saveReminders(
            getReminderTimes({
              reminders: { ...NO_REMINDERS, ...wanted },
              place: where,
              prayerSettings: readPrayerSettings(how, where),
              now: Date.now(),
            }),
          );
          setSent({ at: Date.now(), choices });
        } else {
          await removeReminders();
          setSent(null);
        }
      } catch {
        // Offline: the next page tries again.
      }
    }, WAIT_MS);
    return () => clearTimeout(timer);
  }, [isWanted, choices, sent, setSent]);
}
