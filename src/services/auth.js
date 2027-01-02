import { PROGRESS } from "@/lib/progress";
import { readSaved, writeSaved } from "@/lib/savedItems";
import { STORAGE_KEYS } from "@/lib/storageKeys";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";

// What Supabase answers when an account or its session was deleted.
const GONE = ["user_not_found", "session_not_found"];

let hasCheckedAccount = false;

export async function signInWithGoogle() {
  const { error } = await createClient().auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${window.location.origin}/auth/callback`,
      // Lets people pick another account instead of reusing the last one.
      queryParams: { prompt: "select_account" },
    },
  });
  return { error };
}

// Signs out, forgets some items on this device and opens the first screen.
// shouldForget(key) says which of the saved items go.
async function leave(shouldForget) {
  if (isSupabaseConfigured) {
    // "local" signs out this device only.
    await createClient().auth.signOut({ scope: "local" });
  }
  try {
    Object.keys(window.localStorage)
      .filter(shouldForget)
      .forEach((key) => window.localStorage.removeItem(key));
  } catch {
    // The browser blocks storage, so there is nothing to forget.
  }
  window.location.replace("/");
}

// An account's results have its id at the end of their name, so only that account sees them.
const isAccountResult = (key) =>
  [
    STORAGE_KEYS.quizResults,
    STORAGE_KEYS.ramadanResults,
    STORAGE_KEYS.extraGames,
    STORAGE_KEYS.unfinished,
    STORAGE_KEYS.deeds,
    ...Object.values(PROGRESS).map(({ key }) => key),
    STORAGE_KEYS.unsentAnswers,
  ].some((name) => key.startsWith(`${name}:`));

// Everything a person has done stays on this device, ready for their next sign-in.
// Some of it is only saved here, such as Ramadan days played in test mode.
export function signOut() {
  return leave((key) => key === STORAGE_KEYS.guestName || key === STORAGE_KEYS.lastUser);
}

// Makes this device like new, quiz results included. For testing.
export function startOver() {
  return leave((key) => Object.values(STORAGE_KEYS).includes(key) || isAccountResult(key));
}

// A browser keeps its sign-in after an account is deleted, so ask Supabase once per visit.
// Connection problems are ignored, so people stay signed in while offline.
async function signOutIfDeleted() {
  const { error } = await createClient().auth.getUser();
  if (error && (GONE.includes(error.code) || error.name === "AuthSessionMissingError")) {
    await signOut();
  }
}

// Whether this browser still holds a sign-in. Supabase removes it when someone signs out.
const hasSignIn = () => /(^|; )sb-[^=]+-auth-token(\.\d+)?=/.test(document.cookie);

// Who was signed in last: { id, email, username }. A sign-in is renewed every hour, which needs
// the internet. Without it Supabase has no answer, so this one stays. They see what is on their
// device, and the database still asks for a real sign-in.
function getLastUser() {
  return hasSignIn() ? readSaved(STORAGE_KEYS.lastUser, null) : null;
}

function keepLastUser({ id, email }) {
  const last = readSaved(STORAGE_KEYS.lastUser, null);
  if (last?.id === id && last.email === email) return;
  writeSaved(STORAGE_KEYS.lastUser, { id, email });
}

// Calls onChange with the user, or null, now and on every change.
// Returns a function that stops listening.
export function watchUser(onChange) {
  const lastUser = getLastUser();
  if (lastUser) onChange(lastUser); // Supabase answers later, and much later without internet

  const { data } = createClient().auth.onAuthStateChange((_event, session) => {
    if (session) keepLastUser(session.user);
    onChange(session?.user ?? getLastUser());
    if (session && !hasCheckedAccount) {
      hasCheckedAccount = true;
      setTimeout(signOutIfDeleted, 0); // Supabase must finish this callback first
    }
  });
  return () => data.subscription.unsubscribe();
}
