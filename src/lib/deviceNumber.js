// A random number kept on this device under a name from STORAGE_KEYS.
// null when there is none, or when the browser blocks storage.
export function readDeviceNumber(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

// The same, but makes the number the first time.
export function getDeviceNumber(key) {
  const saved = readDeviceNumber(key);
  if (saved) return saved;
  const digits = Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
  try {
    localStorage.setItem(key, digits.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5"));
  } catch {
    return null;
  }
  return readDeviceNumber(key);
}

export function removeDeviceNumber(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // Nothing was saved either.
  }
}
