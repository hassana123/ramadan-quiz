// Runs in the background of the browser. It lets Hallaly open without internet, and shows reminders.
// People who are online always get the newest page. The saved copy is only for when the internet
// is gone or very slow.

// Every version of Hallaly has its own cache with its pages and the files they use.
// The Qur'an text and the cities stay from one version to the next.
const APP = "hallaly-app-";
const DATA = "hallaly-data"; // also used in src/services/offline.js
const SLOW_MS = 6000;

// The same for everyone, with nobody's name or progress in them: those stay on the phone itself.
// Never add the admin pages here, or anything that needs the server.
const PAGES = [
  "/", // the installed app opens here
  "/home",
  "/prayers",
  "/qibla",
  "/fasting",
  "/quran",
  "/quran/read",
  "/quran/search",
  "/quran/goal",
  "/quran/plan",
  "/memorization",
  "/memorization/session",
  "/tasbih",
  "/hadith",
  "/duas",
  "/duas/morning",
  "/duas/evening",
  "/duas/fasting",
  "/duas/travel",
  "/duas/illness",
  "/duas/worry",
  "/duas/sleep",
  "/deeds",
  "/badges",
  "/menu",
  "/reminders",
  "/privacy",
];

const OFFLINE_PAGE = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>No internet | Hallaly</title>
<style>
body { margin: 0; min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 24px; box-sizing: border-box; background: #0b3a1b; color: #fff; font-family: sans-serif; text-align: center; }
p { color: #d6ffd8; line-height: 1.6; }
button { margin-top: 16px; min-height: 52px; padding: 0 32px; border: 0; border-radius: 20px; background: #ffb547; color: #1b1740; font: 700 16px sans-serif; }
nav { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; max-width: 320px; }
a { padding: 12px 18px; border: 1px solid rgb(255 255 255 / 0.35); border-radius: 99px; color: #fff; text-decoration: none; }
</style>
</head>
<body>
<h1>You're offline</h1>
<p>This page needs the internet. These don't:</p>
<nav><a href="/prayers">Prayer times</a><a href="/quran">Qur'an</a><a href="/tasbih">Tasbih</a><a href="/fasting">Fasting</a></nav>
<button onclick="location.reload()">Try again</button>
</body>
</html>`;

// ---- Saving ----

const isAppCache = (name) => name.startsWith(APP);

async function findSaved(url, options) {
  const saved = await caches.match(url, options);
  return saved ?? null;
}

// Keeps a file unless it is saved already. Files in _next/static never change: a new version of
// one gets a new name.
async function saveFile(cache, url) {
  if (await cache.match(url)) return;
  const response = (await findSaved(url)) ?? (await fetch(url));
  if (response.ok) await cache.put(url, response);
}

// A picture comes in many sizes. Only one is saved, under this name.
const getPictureKey = (address) =>
  `/saved-picture?${new URLSearchParams({ url: new URL(address, self.location.origin).searchParams.get("url") })}`;

async function savePage(cache, path) {
  const response = await fetch(path, { cache: "no-cache" });
  // Saved as plain HTML, without cookies or anything else about this visit.
  if (!response.ok || response.redirected) return;
  const html = await response.text();
  const files = [...new Set(html.match(/\/_next\/static\/[^"'\\\s<>)]+/g) ?? [])];
  for (const file of files) await saveFile(cache, file);

  for (const file of files.filter((name) => name.includes(".css"))) {
    const css = await (await cache.match(file)).text();
    const used = [...css.matchAll(/url\(["']?(?!data:|#)([^"')]+)/g)];
    for (const [, name] of used) await saveFile(cache, new URL(name, new URL(file, self.location.origin)).href);
  }
  for (const [, picture] of html.matchAll(/ src="(\/_next\/image\?[^"]+)"/g)) {
    const address = picture.replaceAll("&amp;", "&");
    const key = getPictureKey(address);
    if (await cache.match(key)) continue;
    const image = await fetch(address);
    if (image.ok) await cache.put(key, image);
  }
  // Last, so a saved page always has all its files.
  await cache.put(path, new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } }));
}

// Saves this version once, a little at a time, then removes the versions before it.
let saving = null;
async function saveApp(version) {
  const name = APP + version;
  const cache = await caches.open(name);
  if (await cache.match("/is-complete")) return;
  for (const path of PAGES) await savePage(cache, path);
  await cache.put("/is-complete", new Response("yes"));
  const names = await caches.keys();
  await Promise.all(names.filter((other) => isAppCache(other) && other !== name).map((other) => caches.delete(other)));
}

self.addEventListener("message", (event) => {
  if (event.data?.type !== "save-app") return;
  // If the internet drops halfway, the next visit carries on from there.
  saving ??= saveApp(String(event.data.version))
    .catch(() => {})
    .finally(() => {
      saving = null;
    });
  event.waitUntil(saving);
});

// ---- Opening ----

const offlinePage = () =>
  new Response(OFFLINE_PAGE, { headers: { "Content-Type": "text/html; charset=utf-8" } });

// The newest page, or the saved one when there is no answer in time.
async function openPage(request) {
  const { pathname } = new URL(request.url);
  const fresh = fetch(request);
  if (!PAGES.includes(pathname)) return fresh.catch(offlinePage);

  const slow = new Promise((resolve) => setTimeout(resolve, SLOW_MS, null));
  const answer = await Promise.race([fresh.catch(() => null), slow]);
  if (answer) return answer;
  return (await findSaved(pathname)) ?? fresh.catch(offlinePage);
}

async function openFile(request) {
  const saved = await findSaved(request);
  if (saved) return saved;
  const response = await fetch(request);
  if (response.ok) {
    await (await getAppCache())?.put(request, response.clone()).catch(() => {});
  }
  return response;
}

// The cache of the version that is open. null before the first one is saved.
async function getAppCache() {
  const name = (await caches.keys()).filter(isAppCache).pop();
  return name ? caches.open(name) : null;
}

async function openPicture(request) {
  const key = getPictureKey(request.url);
  try {
    const response = await fetch(request);
    const cache = response.ok && (await getAppCache());
    if (cache && !(await cache.match(key))) await cache.put(key, response.clone()).catch(() => {});
    return response;
  } catch (error) {
    const saved = await findSaved(key);
    if (saved) return saved;
    throw error;
  }
}

// The Qur'an text and the cities: the newest, and the saved copy without internet.
async function openData(request) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      await (await caches.open(DATA)).put(request, response.clone()).catch(() => {});
    }
    return response;
  } catch (error) {
    const saved = await findSaved(request);
    if (saved) return saved;
    throw error;
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (request.mode === "navigate") event.respondWith(openPage(request));
  else if (url.pathname.startsWith("/_next/static/")) event.respondWith(openFile(request));
  else if (url.pathname === "/_next/image") event.respondWith(openPicture(request));
  else if (url.pathname.startsWith("/quran-text/") || url.pathname === "/cities.json") {
    event.respondWith(openData(request));
  }
});

// ---- Starting ----

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      await self.clients.claim();
      // The first Hallaly site saved its home page in visitors' browsers and kept showing it.
      const hadOldSite = await caches.delete("ramadan-quiz");
      if (!hadOldSite) return;
      const pages = await self.clients.matchAll({ type: "window" });
      // Not awaited: the reload waits for this file to be ready, so waiting here would freeze both.
      pages.forEach((page) => page.navigate(page.url).catch(() => {}));
    })(),
  );
});

// ---- Reminders ----

self.addEventListener("push", (event) => {
  let reminder = {};
  try {
    reminder = event.data.json();
  } catch {
    // A phone must always show something for a push, so an empty one still says this.
  }
  event.waitUntil(
    self.registration.showNotification(reminder.title ?? "Hallaly", {
      body: reminder.body ?? "",
      icon: "/icons/icon-192x192.png",
      badge: "/icons/badge-96.png",
      tag: reminder.kind ?? "hallaly", // a new one takes the place of the last one of its kind
      data: { path: reminder.path ?? "/home" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.path ?? "/home", self.location.origin);
  event.waitUntil(
    (async () => {
      const pages = await self.clients.matchAll({ type: "window" });
      const open = pages.find((page) => new URL(page.url).pathname === url.pathname);
      if (open) return open.focus();
      return self.clients.openWindow(url.href);
    })(),
  );
});
