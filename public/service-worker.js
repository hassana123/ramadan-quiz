// Older Android browsers only offer to install a site that has one of these files.
// It saves nothing, so people always get the newest Hallaly. Without internet it says so.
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
</style>
</head>
<body>
<h1>You're offline</h1>
<p>Hallaly needs the internet. Check your connection and try again.</p>
<button onclick="location.reload()">Try again</button>
</body>
</html>`;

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

self.addEventListener("fetch", (event) => {
  if (event.request.mode !== "navigate") return;
  event.respondWith(
    fetch(event.request).catch(
      () => new Response(OFFLINE_PAGE, { headers: { "Content-Type": "text/html; charset=utf-8" } }),
    ),
  );
});
