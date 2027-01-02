import { getShuffledQuestions } from "@/lib/dailyQuiz";
import { getLatestDate } from "@/lib/dates";
import { getHijriDate } from "@/lib/hijri";
import { getRamadanDays } from "@/lib/ramadanDays";
import { loadMoonDates } from "@/lib/serverMoonDates";
import { cleanRoomCode, MAX_PLAYERS, ROOM_SIZES } from "@/lib/rooms";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

// POST /api/rooms with { most } makes a quiz room for that many people, and with { code } starts a finished one again.
// The questions are chosen here and never sent to the host. Ramadan's own are left out.
export async function POST(request) {
  if (!isSupabaseConfigured) return Response.json({ error: "not_set_up" }, { status: 503 });
  const body = await request.json().catch(() => null);
  await loadMoonDates();
  const { year } = getHijriDate(getLatestDate());
  const questions = getShuffledQuestions(await getRamadanDays(year)).map(({ id }) => id);

  // The database checks who is asking, from their sign-in cookie.
  const supabase = await createClient();
  const { data, error } = body?.code
    ? await supabase.rpc("restart_room", { room_code: cleanRoomCode(String(body.code)), questions })
    : await supabase.rpc("create_room", { questions, most: ROOM_SIZES.includes(body?.most) ? body.most : MAX_PLAYERS });
  if (error) return Response.json({ error: error.message }, { status: 400 });
  return Response.json(body?.code ? data : { code: data });
}
