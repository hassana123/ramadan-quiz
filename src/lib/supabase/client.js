import { createBrowserClient } from "@supabase/ssr";
import { supabaseKey, supabaseUrl } from "./env";

// For the browser. Supabase reuses one client however often this is called.
export function createClient() {
  return createBrowserClient(supabaseUrl, supabaseKey);
}
