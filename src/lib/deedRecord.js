// The deeds someone saved, by day: { "2027-01-08": { id, isDone, isWaiting } }
// id: the deed they chose. isWaiting: the account doesn't have this change yet.

// A guest's finished days and choices, in that form.
export function toRecord(doneDays, choices) {
  const days = new Set([...doneDays, ...Object.keys(choices)]);
  return Object.fromEntries(
    [...days].map((day) => [day, { id: choices[day], isDone: doneDays.includes(day) }]),
  );
}

// Adds what someone did as a guest to their account's deeds. A finished deed is never lost.
export function addGuestDeeds(own, guest) {
  const added = Object.entries(guest)
    .filter(([day, { isDone }]) => !own[day] || (isDone && !own[day].isDone))
    .map(([day, deed]) => [day, { ...deed, isWaiting: true }]);
  return { ...own, ...Object.fromEntries(added) };
}

export const getWaiting = (record) =>
  Object.fromEntries(Object.entries(record).filter(([, { isWaiting }]) => isWaiting));

// What the account has, with this device's unsent changes on top.
export const matchAccount = (record, account) => ({ ...account, ...getWaiting(record) });

// Marks deeds as sent, except the ones that changed again in the meantime.
export function markSent(record, sent) {
  return Object.fromEntries(
    Object.entries(record).map(([day, deed]) => {
      const isSame = sent[day] && sent[day].id === deed.id && sent[day].isDone === deed.isDone;
      return [day, isSame ? { id: deed.id, isDone: deed.isDone } : deed];
    }),
  );
}
