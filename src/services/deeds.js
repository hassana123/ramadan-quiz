import { createClient } from "@/lib/supabase/client";

// This account's deeds: { "2027-01-08": { id, isDone } }. The database only gives people their own.
export async function fetchDeeds() {
  const deeds = {};
  const size = 1000; // the most rows Supabase gives at once
  for (let from = 0; ; from += size) {
    const { data, error } = await createClient()
      .from("deeds")
      .select("day, deed_id, is_done")
      .order("day")
      .range(from, from + size - 1);
    if (error) throw error;
    data.forEach((row) => {
      deeds[row.day] = { id: row.deed_id, isDone: row.is_done };
    });
    if (data.length < size) return deeds;
  }
}

// deeds: the days to save, in the same form. userId makes sure they go to the right account.
export async function saveDeeds(userId, deeds) {
  const { error } = await createClient()
    .from("deeds")
    .upsert(
      Object.entries(deeds).map(([day, { id, isDone }]) => ({
        user_id: userId,
        day,
        deed_id: id ?? null,
        is_done: isDone,
      })),
    );
  if (error) throw error;
}
