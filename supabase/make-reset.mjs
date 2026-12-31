// Puts reset-start.sql and every migration into one file, supabase/reset.sql.
// Run it after changing a migration: npm run db:reset-file
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8").trimEnd();
const migrations = readdirSync(new URL("migrations/", import.meta.url)).sort();

const end = `-- The admins come back with their usernames.
insert into public.profiles (user_id, username, role)
select user_id, username, 'admin' from kept_admins;

commit;

-- Tells the app's connection about the new tables straight away.
notify pgrst, 'reload schema';

-- Who is an admin now.
select username, role from public.profiles;`;

const parts = [
  read("reset-start.sql"),
  ...migrations.map((name) => `-- ===== ${name} =====\n\n${read(`migrations/${name}`)}`),
  end,
];
writeFileSync(new URL("reset.sql", import.meta.url), `${parts.join("\n\n")}\n`);
console.log(`supabase/reset.sql is ready, with ${migrations.length} migrations.`);
