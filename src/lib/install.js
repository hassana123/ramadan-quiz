// How someone can put Hallaly on their home screen, which depends on their phone and browser.

const CHANGED = "hallaly-install";
let offer = null; // the browser's own install window, kept until someone asks for it

// Android and desktop browsers offer to install the app by themselves. This keeps the offer, so
// our own window can use it. iPhones never send one: people add the app from the Share menu.
export function watchInstallOffer() {
  const keep = (event) => {
    event.preventDefault();
    offer = event;
    window.dispatchEvent(new Event(CHANGED));
  };
  const clear = () => {
    offer = null;
    window.dispatchEvent(new Event(CHANGED));
  };
  window.addEventListener("beforeinstallprompt", keep);
  window.addEventListener("appinstalled", clear);
  return () => {
    window.removeEventListener("beforeinstallprompt", keep);
    window.removeEventListener("appinstalled", clear);
  };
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

// "offer":   the browser can install it with one tap
// "safari", "chrome" or "other": an iPhone browser, where it is in the Share menu
// "in-app":  a page opened inside an app such as Instagram, which can't add it
// null:      it is installed already, or this browser can't do it
export function getInstallWay() {
  if (isInstalled()) return null;
  if (offer) return "offer";
  if (!isApplePhone()) return null;
  const browser = navigator.userAgent;
  if (/FBAN|FBAV|Instagram|Snapchat|TikTok|musical_ly|Line\//.test(browser)) return "in-app";
  if (/CriOS/.test(browser)) return "chrome";
  if (/FxiOS|EdgiOS|OPiOS|OPT\/|DuckDuckGo|GSA\//.test(browser)) return "other";
  return /Safari\//.test(browser) ? "safari" : "in-app";
}

// Opens the browser's install window. It works once for each offer.
export async function acceptInstallOffer() {
  const current = offer;
  offer = null;
  await current?.prompt();
  window.dispatchEvent(new Event(CHANGED));
}
