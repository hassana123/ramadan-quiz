// Written out in full because Next.js only fills in NEXT_PUBLIC_ names it can see.
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

// Without these values the app still works, but everyone is a guest.
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);
