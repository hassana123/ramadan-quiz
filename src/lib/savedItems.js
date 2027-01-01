// Reads and writes what is saved on this device. Components use hooks/useLocalStorage.js.

const CHANGED = "hallaly-storage";

export function listenToSaved(onChange) {
  window.addEventListener("storage", onChange); // other tabs
  window.addEventListener(CHANGED, onChange); // this tab
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGED, onChange);
  };
}

// The text as it is saved. null when there is none, or when the browser blocks storage.
export function readText(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function parseSaved(text, fallback) {
  if (text === null) return fallback;
  try {
    return JSON.parse(text);
  } catch {
    return fallback;
  }
}

export const readSaved = (key, fallback) => parseSaved(readText(key), fallback);

// false when the storage is full or blocked, so nothing was saved.
export function writeSaved(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    return false;
  }
  window.dispatchEvent(new Event(CHANGED));
  return true;
}

export function removeSaved(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    return; // nothing was saved either
  }
  window.dispatchEvent(new Event(CHANGED));
}
