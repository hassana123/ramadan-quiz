// How someone can put Hallaly on their home screen, which depends on their phone and browser.

const CHANGED = "hallaly-install";
let offer = null; // the browser's own install window, kept until someone asks for it

// Android and desktop browsers offer to install the app by themselves. This keeps the offer, so
// our own window can use it. iPhones never send one: people add the app from the Share menu.
// It listens as soon as this file loads, because the offer can come before the page is ready.
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    offer = event;
    window.dispatchEvent(new Event(CHANGED));
  });
  window.addEventListener("appinstalled", () => {
    offer = null;
    window.dispatchEvent(new Event(CHANGED));
  });
}

const SAVE_AFTER_MS = 5000; // the page someone is opening comes first

// Older Android browsers make no offer without this. It also saves the app for when there is
// no internet. See public/service-worker.js.
export function startServiceWorker() {
  if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
  navigator.serviceWorker.register("/service-worker.js", { updateViaCache: "none" }).catch(() => {});
  navigator.serviceWorker.ready.then((registration) => {
    setTimeout(
      // Read now, as a new version of the file may have taken over.
      () => registration.active?.postMessage({ type: "save-app", version: process.env.NEXT_PUBLIC_VERSION }),
      SAVE_AFTER_MS,
    );
  });
}

export function listenToInstall(onChange) {
  window.addEventListener(CHANGED, onChange);
  return () => window.removeEventListener(CHANGED, onChange);
}

const isInstalled = () =>
  window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;

// An iPad says it is a Mac, but a Mac has no touch screen.
const isApplePhone = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

const IN_APP = /FBAN|FBAV|Instagram|Snapchat|TikTok|musical_ly|Line\/|; wv\)/;

// "offer":   the browser can install it with one tap
// "samsung" or "android": an Android browser that made no offer, where it is in the menu
// "safari", "chrome" or "other": an iPhone browser, where it is in the Share menu
// "in-app-android" or "in-app-iphone": opened inside an app such as Instagram, which can't add it
// null:      it is installed already, or this browser can't do it
export function getInstallWay() {
  if (isInstalled()) return null;
  if (offer) return "offer";
  const browser = navigator.userAgent;
  if (/Android/.test(browser)) {
    if (IN_APP.test(browser)) return "in-app-android";
    return /SamsungBrowser/.test(browser) ? "samsung" : "android";
  }
  if (!isApplePhone()) return null;
  if (IN_APP.test(browser)) return "in-app-iphone";
  if (/CriOS/.test(browser)) return "chrome";
  if (/FxiOS|EdgiOS|OPiOS|OPT\/|DuckDuckGo|GSA\//.test(browser)) return "other";
  return /Safari\//.test(browser) ? "safari" : "in-app-iphone";
}

// Opens the browser's install window. It works once for each offer.
export async function acceptInstallOffer() {
  const current = offer;
  offer = null;
  await current?.prompt();
  window.dispatchEvent(new Event(CHANGED));
}
