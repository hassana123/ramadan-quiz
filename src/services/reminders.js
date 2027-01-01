import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";

// The public half of the key that Hallaly signs its reminders with. See "Reminders" in README.md.
const KEY = process.env.NEXT_PUBLIC_VAPID_KEY;

export const areRemindersSetUp = Boolean(KEY && isSupabaseConfigured);

export const canRemind = () =>
  typeof window !== "undefined" &&
  "serviceWorker" in navigator &&
  "PushManager" in window &&
  "Notification" in window;

// "granted", "denied" or "default" (not asked yet)
export const getPermission = () => (canRemind() ? Notification.permission : "denied");
export const askPermission = () => Notification.requestPermission();

function toBytes(key) {
  const text = atob(key.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(text, (letter) => letter.charCodeAt(0));
}

const getAddress = async () => (await navigator.serviceWorker.ready).pushManager.getSubscription();

async function makeAddress() {
  const { pushManager } = await navigator.serviceWorker.ready;
  const options = { userVisibleOnly: true, applicationServerKey: toBytes(KEY) };
  try {
    return (await pushManager.getSubscription()) ?? (await pushManager.subscribe(options));
  } catch {
    // It still has an address made with an older key.
    await (await pushManager.getSubscription())?.unsubscribe();
    return pushManager.subscribe(options);
  }
}

// times: [{ kind, at }]. Only these leave the phone, never the place or the settings.
export async function saveReminders(times) {
  const { endpoint, keys } = (await makeAddress()).toJSON();
  const { error } = await createClient().rpc("save_reminders", {
    endpoint,
    p256dh: keys.p256dh,
    auth: keys.auth,
    reminders: times.map(({ kind, at }) => ({ kind, at: new Date(at).toISOString() })),
  });
  if (error) throw error;
}

export async function removeReminders() {
  if (!canRemind() || !(await navigator.serviceWorker.getRegistration())) return;
  const address = await getAddress();
  if (!address) return;
  const { error } = await createClient().rpc("remove_reminders", { endpoint: address.endpoint });
  if (error) throw error;
  await address.unsubscribe();
}
