import { getMovedRamadans, RAMADAN_COLUMNS } from "@/lib/moonDates";
import { readText, writeSaved } from "@/lib/savedItems";
import { STORAGE_KEYS } from "@/lib/storageKeys";
import { createClient } from "@/lib/supabase/client";

// Brings the dates admins set to this device, so they also work without internet.
export async function fetchMoonDates() {
  const { data, error } = await createClient().from("ramadan_seasons").select(RAMADAN_COLUMNS);
  if (error) throw error;
  const moved = getMovedRamadans(data);
  if (readText(STORAGE_KEYS.moonDates) !== JSON.stringify(moved)) writeSaved(STORAGE_KEYS.moonDates, moved);
}

// One Ramadan, for the admin page: { usualStart, start, length }. null when the year isn't there.
export async function fetchRamadan(year) {
  const { data, error } = await createClient()
    .from("ramadan_seasons")
    .select(RAMADAN_COLUMNS)
    .eq("year", year);
  if (error) throw error;
  const [row] = data;
  return row ? { usualStart: row.usual_start, start: row.starts_on, length: row.days } : null;
}

export async function saveRamadan(year, { start, length }) {
  const { error } = await createClient().rpc("admin_set_ramadan", { season: year, first_day: start, length });
  if (error) throw error;
  await fetchMoonDates().catch(() => {}); // saved already; this device hears of it later
}
