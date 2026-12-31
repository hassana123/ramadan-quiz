export const USERNAME_MIN = 2;
export const USERNAME_MAX = 30;

export function cleanUsername(value) {
  return value.trim().replace(/\s+/g, " ");
}

// Returns a message to show, or null when the name is fine.
// The database checks the length again (supabase/migrations).
export function getUsernameError(value) {
  const length = [...cleanUsername(value)].length;
  if (length < USERNAME_MIN) return `Use at least ${USERNAME_MIN} characters.`;
  if (length > USERNAME_MAX) return `Use ${USERNAME_MAX} characters or fewer.`;
  return null;
}
