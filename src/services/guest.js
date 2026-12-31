import { getDeviceNumber, readDeviceNumber, removeDeviceNumber } from "@/lib/deviceNumber";
import { STORAGE_KEYS } from "@/lib/storageKeys";
import { createClient } from "@/lib/supabase/client";

const KEY = STORAGE_KEYS.guestPlayer;

// The number that a guest's scores belong to. Only guests who have played have one.
export const readGuest = () => readDeviceNumber(KEY);
export const getGuest = () => getDeviceNumber(KEY);

export async function renameGuest(name) {
  const guest = readGuest();
  if (guest) await createClient().rpc("rename_guest", { guest, guest_name: name });
}

// Moves the scores of a guest who signed in to their account.
export async function claimGuest() {
  const guest = readGuest();
  if (!guest) return;
  const { error } = await createClient().rpc("claim_guest", { guest });
  if (!error) removeDeviceNumber(KEY);
}
