import { timingSafeEqual } from "node:crypto";
import { sendNotification } from "web-push";
import { REMINDER_TEXTS } from "@/lib/reminders";
import { SITE } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";

const SECONDS_TO_ARRIVE = 15 * 60; // a phone that is off for longer doesn't get an old reminder
const GONE = [404, 410]; // someone turned them off, or removed the app

function isOurDatabase(request) {
  const secret = process.env.REMINDERS_SECRET;
  if (!secret) return false;
  const wanted = Buffer.from(`Bearer ${secret}`);
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  return wanted.length === given.length && timingSafeEqual(wanted, given);
}

// POST /api/reminders with { reminders: [{ endpoint, p256dh, auth, kind }] }
// Only the database calls this, every minute when something is due. See send_due_reminders.
export async function POST(request) {
  if (!isOurDatabase(request)) return Response.json({ error: "not_allowed" }, { status: 401 });
  const publicKey = process.env.NEXT_PUBLIC_VAPID_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  if (!publicKey || !privateKey) return Response.json({ error: "not_set_up" }, { status: 503 });

  const body = await request.json().catch(() => null);
  const reminders = Array.isArray(body?.reminders) ? body.reminders.filter(({ kind }) => kind in REMINDER_TEXTS) : [];
  const supabase = await createClient();

  const results = await Promise.all(
    reminders.map(async ({ endpoint, p256dh, auth, kind }) => {
      try {
        await sendNotification(
          { endpoint, keys: { p256dh, auth } },
          JSON.stringify({ kind, ...REMINDER_TEXTS[kind] }),
          {
            vapidDetails: { subject: SITE.url, publicKey, privateKey },
            TTL: SECONDS_TO_ARRIVE,
            urgency: "high",
            topic: kind,
            timeout: 10_000,
          },
        );
        return "sent";
      } catch (error) {
        if (!GONE.includes(error.statusCode)) return "failed";
        await supabase.rpc("remove_reminders", { endpoint });
        return "gone";
      }
    }),
  );
  const count = (result) => results.filter((item) => item === result).length;
  return Response.json({ sent: count("sent"), gone: count("gone"), failed: count("failed") });
}
