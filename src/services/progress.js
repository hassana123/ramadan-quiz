import { createClient } from "@/lib/supabase/client";

const SIZE = 1000; // the most rows Supabase gives at once

// Everything this account saved: { quran: { goal: "whole" }, hadith: { ... } }.
// The database only gives people their own.
export async function fetchProgress() {
  const progress = {};
  for (let from = 0; ; from += SIZE) {
    const { data, error } = await createClient()
      .from("progress")
      .select("kind, item, value")
      .order("kind")
      .order("item")
      .range(from, from + SIZE - 1);
    if (error) throw error;
    data.forEach(({ kind, item, value }) => {
      progress[kind] = { ...progress[kind], [item]: value };
    });
    if (data.length < SIZE) return progress;
  }
}

// rows: [{ kind, item, value }]. userId makes sure they go to the right account.
export async function saveProgress(userId, rows) {
  const { error } = await createClient()
    .from("progress")
    .upsert(rows.map((row) => ({ ...row, user_id: userId })));
  if (error) throw error;
}
