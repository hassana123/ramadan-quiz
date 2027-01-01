import { readDeviceNumber } from "@/lib/deviceNumber";
import { STORAGE_KEYS } from "@/lib/storageKeys";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { startOver } from "./auth";
import { removeReminders } from "./reminders";

async function run(name, values) {
  const { error } = await createClient().rpc(name, values);
  if (error) throw error;
}

// Deletes someone's account, or what a guest left in the database, and then everything on this
// device. The device goes last, so nothing is lost there when the internet is gone.
export async function deleteMyData(isGuest) {
  if (isSupabaseConfigured) {
    await run("forget_device", {
      guest: readDeviceNumber(STORAGE_KEYS.guestPlayer),
      device: readDeviceNumber(STORAGE_KEYS.device),
    });
    await removeReminders().catch(() => {}); // they stop by themselves after a month
    if (!isGuest) await run("delete_my_account");
  }
  await startOver();
}
