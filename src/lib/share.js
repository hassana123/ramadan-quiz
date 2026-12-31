// The apps on the share sheet. Each link opens the app with the message already written.
export function getShareLinks({ title, text, url }) {
  const message = encodeURIComponent(`${text}\n${url}`);
  return [
    { name: "WhatsApp", icon: "whatsapp", href: `https://wa.me/?text=${message}` },
    {
      name: "Telegram",
      icon: "telegram",
      href: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
    },
    { name: "X", icon: "x", href: `https://twitter.com/intent/tweet?text=${message}` },
    { name: "Messages", icon: "message", href: `sms:?&body=${message}` },
    { name: "Email", icon: "mail", href: `mailto:?subject=${encodeURIComponent(title)}&body=${message}` },
  ];
}

// The address of a page in this app: getAppUrl("/rooms")
export const getAppUrl = (path = "") => window.location.origin + path;

// Whether a link only opens on the computer that runs the app, as during development.
export const isLocalUrl = (url) => ["localhost", "127.0.0.1"].includes(new URL(url).hostname);
