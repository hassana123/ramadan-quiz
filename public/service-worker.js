// The old Hallaly site saved its home page in visitors' browsers and kept showing it.
// This replacement deletes that saved copy, removes itself and reloads the page.
self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      await caches.delete("ramadan-quiz");
      await self.registration.unregister();
      const pages = await self.clients.matchAll({ type: "window" });
      await Promise.all(pages.map((page) => page.navigate(page.url).catch(() => {})));
    })()
  );
});
