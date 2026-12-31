import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

// Google sends people back here after they sign in.
export async function GET(request) {
  const code = request.nextUrl.searchParams.get("code");
  redirect(await finishSignIn(code));
}

// Returns the page to open next.
async function finishSignIn(code) {
  if (!code || !isSupabaseConfigured) return "/?signin=failed";

  const supabase = await createClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return "/?signin=failed";

  // New people choose a name first. Everyone else goes straight home.
  const { data: profile } = await supabase
    .from("profiles")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();
  return profile ? "/home" : "/username";
}
