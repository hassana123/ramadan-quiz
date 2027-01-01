// Shows new keys for reminders: npm run reminders:keys
// Run it once. New keys later would stop the reminders people already have.
import { randomBytes } from "node:crypto";
import { generateVAPIDKeys } from "web-push";

const { publicKey, privateKey } = generateVAPIDKeys();
console.log(`
Put these three in Vercel, under Settings > Environment Variables, then deploy again.
Keep the last two secret: never put them in GitHub or in a message.

NEXT_PUBLIC_VAPID_KEY=${publicKey}
VAPID_PRIVATE_KEY=${privateKey}
REMINDERS_SECRET=${randomBytes(32).toString("base64url")}

REMINDERS_SECRET also goes in supabase/reminders-setup.sql, when you run that in Supabase.
`);
