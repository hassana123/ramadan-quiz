import { toDateKey } from "@/lib/dates";
import { getDeviceNumber } from "@/lib/deviceNumber";
import { STORAGE_KEYS } from "@/lib/storageKeys";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";

// Adds one to an action from lib/activity.js. The app never waits for it, and never fails with it.
export function recordActivity(action) {
  const device = isSupabaseConfigured && getDeviceNumber(STORAGE_KEYS.device);
  if (!device) return;
  createClient()
    .rpc("record_activity", { device, today: toDateKey(new Date()), action_name: action })
    .then(
      () => {},
      () => {},
    );
}
