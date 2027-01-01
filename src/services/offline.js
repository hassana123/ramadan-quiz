// Saves the Qur'an on the phone. public/service-worker.js gives the saved files back when there
// is no internet, and saves the app's pages by itself.

const DATA = "hallaly-data";
const AT_ONCE = 6;
const FILES = [
  ...Array.from({ length: 114 }, (_, index) => `/quran-text/${index + 1}.json`),
  "/quran-text/meanings.json",
];

export const canSaveFiles = () => typeof window !== "undefined" && "caches" in window && "serviceWorker" in navigator;

async function getMissing(cache) {
  const saved = new Set((await cache.keys()).map(({ url }) => new URL(url).pathname));
  return FILES.filter((file) => !saved.has(file));
}

export async function isQuranSaved() {
  if (!canSaveFiles()) return false;
  return (await getMissing(await caches.open(DATA))).length === 0;
}

// onProgress gets how much is saved, from 0 to 1. Stopping halfway keeps what is there.
export async function saveQuran(onProgress) {
  const cache = await caches.open(DATA);
  const missing = await getMissing(cache);
  let saved = FILES.length - missing.length;
  async function work() {
    while (missing.length > 0) {
      await cache.add(missing.pop());
      saved += 1;
      onProgress(saved / FILES.length);
    }
  }
  await Promise.all(Array.from({ length: AT_ONCE }, work));
  // Asks the phone not to clear it when space runs low. It may say no.
  await navigator.storage?.persist?.().catch(() => false);
}
