import { isSame, PROGRESS, settle } from "@/lib/progress";
import { readSaved, removeSaved, writeSaved } from "@/lib/savedItems";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { fetchProgress, saveProgress } from "./progress";

// Keeps an account's progress on this device and in the database. It works offline: changes
// wait on the device, and are sent when there is a connection.

const SEND_AFTER_MS = 1500; // many taps of the tasbih go together
const kinds = Object.values(PROGRESS);

// items: { "page:2027-02-08": 20 }
// waiting: the changes the account doesn't have yet, with what the account had before them.
export const NO_RECORD = { items: {}, waiting: {} };
export const getRecordKey = (kind, userId) => `${kind.key}:${userId}`;

const read = (kind, userId) => readSaved(getRecordKey(kind, userId), NO_RECORD);
const write = (kind, userId, record) => writeSaved(getRecordKey(kind, userId), record);

const getBase = ({ items, waiting }, item) => (item in waiting ? waiting[item] : items[item]) ?? null;

// Puts a guest's progress on top of an account's. guest is undefined when there is none.
export function addGuest(kind, record, guest) {
  if (guest === undefined) return record;
  const items = { ...record.items };
  const waiting = { ...record.waiting };
  Object.entries(kind.toItems(guest)).forEach(([item, mine]) => {
    const theirs = items[item] ?? null;
    const value = settle(kind, item, { base: null, mine, theirs });
    if (isSame(value, theirs)) return;
    waiting[item] = getBase(record, item);
    items[item] = value;
  });
  return { items, waiting };
}

// What someone did before signing in moves to their account, and is then forgotten as a guest's.
function takeGuest(kind, userId) {
  const record = read(kind, userId);
  const guest = readSaved(kind.key, undefined);
  if (guest === undefined) return record;
  const next = addGuest(kind, record, guest);
  if (!write(kind, userId, next)) return record; // full, so leave everything as it was
  removeSaved(kind.key);
  return next;
}

// Saves a change here at once, and in the account soon. change: (old) => new
export function changeProgress(kind, userId, change) {
  const record = takeGuest(kind, userId);
  const old = kind.toItems(kind.fromItems(record.items));
  const next = kind.toItems(change(kind.fromItems(record.items)));
  const items = { ...record.items };
  const waiting = { ...record.waiting };
  new Set([...Object.keys(old), ...Object.keys(next)]).forEach((item) => {
    if (isSame(old[item], next[item])) return;
    waiting[item] = getBase(record, item);
    items[item] = next[item] ?? null;
  });
  const isSaved = write(kind, userId, { items, waiting });
  sendSoon(userId);
  return isSaved;
}

// One at a time, so an older change never lands on a newer one.
let line = Promise.resolve();

// Brings the account's progress here, settles it with this device's changes, and sends those.
// isCurrent: false once someone else is signed in.
export function syncProgress(userId, isCurrent = () => true) {
  if (!isSupabaseConfigured) return line;
  line = line
    .then(async () => {
      if (!isCurrent()) return;
      const account = await fetchProgress();
      if (!isCurrent()) return;

      const rows = [];
      kinds.forEach((kind) => {
        const { items, waiting } = takeGuest(kind, userId);
        const theirs = account[kind.name] ?? {};
        const settled = { ...theirs };
        const bases = {};
        Object.keys(waiting).forEach((item) => {
          const now = theirs[item] ?? null;
          const value = settle(kind, item, { base: waiting[item], mine: items[item], theirs: now });
          settled[item] = value;
          if (isSame(value, now)) return;
          bases[item] = now;
          rows.push({ kind: kind.name, item, value });
        });
        write(kind, userId, { items: settled, waiting: bases });
      });
      if (rows.length === 0) return;

      await saveProgress(userId, rows);
      kinds.forEach((kind) => {
        const { items, waiting } = read(kind, userId);
        const left = { ...waiting };
        rows
          .filter((row) => row.kind === kind.name)
          .forEach(({ item, value }) => {
            // It may have changed again while it was being sent.
            if (isSame(items[item], value)) delete left[item];
            else left[item] = value;
          });
        write(kind, userId, { items, waiting: left });
      });
    })
    .catch(() => {}); // offline: the changes stay waiting
  return line;
}

let timer;
function sendSoon(userId) {
  clearTimeout(timer);
  timer = setTimeout(() => syncProgress(userId), SEND_AFTER_MS);
}
