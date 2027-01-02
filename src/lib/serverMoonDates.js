import "server-only";
import { createClient } from "@supabase/supabase-js";
import { setRamadans } from "./hijri";
import { getMovedRamadans, RAMADAN_COLUMNS } from "./moonDates";
import { isSupabaseConfigured, supabaseKey, supabaseUrl } from "./supabase/env";

const KEEP_MS = 60_000;
let readAt = 0;

// Call it before anything on the server works with Hijri dates. They are the same for everyone.
// When they can't be read, the last known ones stay.
export async function loadMoonDates() {
  if (!isSupabaseConfigured || Date.now() - readAt < KEEP_MS) return;
  const supabase = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });
  const { data, error } = await supabase.from("ramadan_seasons").select(RAMADAN_COLUMNS);
  if (error) return;
  readAt = Date.now();
  setRamadans(getMovedRamadans(data));
}
