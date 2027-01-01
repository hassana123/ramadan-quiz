-- Fasting, saved verses and saved duas follow an account. People can delete their account, or what
-- a guest left here. Phones can ask for reminders.
-- It adds to the database and keeps every account, name and score.

-- ----- Saved progress -----

-- Private, like the rest: only its owner can read it, and it never counts for points.
alter table public.progress drop constraint progress_kind_check;
alter table public.progress add constraint progress_kind_check
  check (kind in (
    'quran', 'memorization', 'dhikr', 'dhikr-today', 'hadith', 'quiz-days',
    'fasting', 'bookmarks', 'duas'
  ));

-- ----- Deleting -----

-- Deletes the account of whoever is signed in. Their name, scores, deeds and saved progress go
-- with it, because those tables delete along with auth.users. It can't be undone.
create function public.delete_my_account()
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  room_code text;
begin
  if me is null then
    raise exception 'Sign in first.';
  end if;
  -- Leaves first, so the other players keep their room and get a new host.
  for room_code in
    select r.code from public.quiz_rooms as r
    join public.quiz_room_players as p on p.room_id = r.id
    where p.user_id = me
  loop
    perform public.leave_room(room_code);
  end loop;
  delete from auth.users as u where u.id = me;
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- ----- Reminders -----

-- A phone that asked for reminders. It isn't linked to an account, a name or a place.
create table public.reminder_devices (
  id uuid primary key default gen_random_uuid(),
  -- Where the phone's maker takes messages for it. Only the real ones, so nobody can make our
  -- server send something to another address.
  endpoint text not null unique check (
    char_length(endpoint) <= 1000 and endpoint ~ (
      '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|'
      || '[a-z0-9-]+\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)/'
    )
  ),
  -- The phone's own keys, so that only it can read the message.
  p256dh text not null check (char_length(p256dh) between 40 and 200),
  auth text not null check (char_length(auth) between 10 and 100),
  saved_at timestamptz not null default now()
);

-- When to remind it. The phone works these out, and sends new ones when the app is opened.
create table public.reminder_times (
  device_id uuid not null references public.reminder_devices (id) on delete cascade,
  kind text not null check (kind in (
    'fajr', 'dhuhr', 'asr', 'maghrib', 'isha', 'suhoor', 'iftar', 'quiz', 'quran'
  )),
  due_at timestamptz not null,
  primary key (device_id, kind, due_at)
);

create index reminder_times_due_at on public.reminder_times (due_at);

-- No policies: the app only reaches these through the functions below.
alter table public.reminder_devices enable row level security;
alter table public.reminder_times enable row level security;
revoke all on public.reminder_devices, public.reminder_times from public, anon, authenticated;

-- Saves a phone with its next reminders, in place of the ones before.
-- reminders: [{ "kind": "fajr", "at": "2027-02-08T04:41:00Z" }]
create function public.save_reminders(endpoint text, p256dh text, auth text, reminders jsonb)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  device uuid;
begin
  if jsonb_typeof(reminders) is distinct from 'array' or jsonb_array_length(reminders) > 400 then
    raise exception 'Too many reminders.';
  end if;
  insert into public.reminder_devices as d (endpoint, p256dh, auth)
  values (save_reminders.endpoint, save_reminders.p256dh, save_reminders.auth)
  on conflict on constraint reminder_devices_endpoint_key
  do update set p256dh = excluded.p256dh, auth = excluded.auth, saved_at = now()
  returning d.id into device;

  delete from public.reminder_times as t where t.device_id = device;
  insert into public.reminder_times (device_id, kind, due_at)
  select device, r.kind, r.at
  from jsonb_to_recordset(reminders) as r (kind text, at timestamptz)
  where r.at > now() and r.at < now() + interval '40 days'
  on conflict do nothing;
end;
$$;

-- Forgets a phone and its reminders. Only the phone itself knows its endpoint.
create function public.remove_reminders(endpoint text)
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  delete from public.reminder_devices as d where d.endpoint = remove_reminders.endpoint;
$$;

revoke all on function public.save_reminders(text, text, text, jsonb) from public;
revoke all on function public.remove_reminders(text) from public;
grant execute on function public.save_reminders(text, text, text, jsonb) to anon, authenticated;
grant execute on function public.remove_reminders(text) to anon, authenticated;

-- Hands the reminders that are due to Hallaly's server, which sends them to the phones.
-- It runs every minute once supabase/reminders-setup.sql has been run. Until then nothing is sent.
create function public.send_due_reminders()
returns integer
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  site text;
  secret text;
  batch jsonb;
  sent integer := 0;
begin
  if not exists (select 1 from public.reminder_times as t where t.due_at <= now()) then
    return 0;
  end if;
  select s.decrypted_secret into site from vault.decrypted_secrets as s where s.name = 'hallaly_site';
  select s.decrypted_secret into secret from vault.decrypted_secrets as s where s.name = 'hallaly_reminders';
  if site is null or secret is null then
    raise exception 'Run supabase/reminders-setup.sql first.';
  end if;

  for batch in
    with due as (
      delete from public.reminder_times as t where t.due_at <= now()
      returning t.device_id, t.kind, t.due_at
    ),
    numbered as (
      select d.endpoint, d.p256dh, d.auth, due.kind,
        (row_number() over () - 1) / 100 as part
      from due join public.reminder_devices as d on d.id = due.device_id
      -- A reminder that is very late is worse than none.
      where due.due_at > now() - interval '10 minutes'
    )
    select jsonb_agg(jsonb_build_object(
      'endpoint', n.endpoint, 'p256dh', n.p256dh, 'auth', n.auth, 'kind', n.kind
    ))
    from numbered as n
    group by n.part
  loop
    perform net.http_post(
      url := site || '/api/reminders',
      body := jsonb_build_object('reminders', batch),
      headers := jsonb_build_object(
        'Content-Type', 'application/json', 'Authorization', 'Bearer ' || secret
      ),
      timeout_milliseconds := 20000
    );
    sent := sent + jsonb_array_length(batch);
  end loop;
  -- Phones that haven't opened Hallaly for two months are forgotten.
  delete from public.reminder_devices as d where d.saved_at < now() - interval '60 days';
  return sent;
end;
$$;

revoke all on function public.send_due_reminders() from public, anon, authenticated;

-- ----- What a guest left here -----

-- Deletes a guest with their scores, and the visits counted for this device. Both are random
-- numbers that only the device itself knows.
create function public.forget_device(guest uuid default null, device uuid default null)
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  delete from public.guest_players as g where g.id = forget_device.guest;
  delete from public.app_activity as a where a.device_id = forget_device.device;
$$;

revoke all on function public.forget_device(uuid, uuid) from public;
grant execute on function public.forget_device(uuid, uuid) to anon, authenticated;

-- Tells the app's connection about the changes straight away.
notify pgrst, 'reload schema';
