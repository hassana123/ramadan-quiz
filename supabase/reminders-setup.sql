-- REMINDERS: RUN THIS ONCE
-- It lets the database look every minute for reminders that are due, and hand them to Hallaly.
--
-- Before you run it:
-- 1. Run supabase/migrations/20270101060000_reminders_and_privacy.sql.
-- 2. On your computer, run: npm run reminders:keys
--    Put the three values it shows in Vercel, and deploy again.
-- 3. Below, put the value of REMINDERS_SECRET in place of PASTE_THE_SECRET_HERE.
--    Don't save this file with the real secret in it: it goes to GitHub.

create extension if not exists pg_cron;
create extension if not exists pg_net;

delete from vault.secrets where name in ('hallaly_site', 'hallaly_reminders');
select vault.create_secret('https://hallaly.vercel.app', 'hallaly_site');
select vault.create_secret('PASTE_THE_SECRET_HERE', 'hallaly_reminders');

select cron.schedule('hallaly-reminders', '* * * * *', 'select public.send_due_reminders()');

-- To stop all reminders: select cron.unschedule('hallaly-reminders');
