const startsWith = (href) => (pathname) => pathname.startsWith(href);

// The admin pages, for the sidebar and the bar on phones.
export const adminLinks = [
  { name: "Overview", icon: "chart", href: "/admin", isOn: (pathname) => pathname === "/admin" },
  { name: "Activity", icon: "eye", href: "/admin/activity", isOn: startsWith("/admin/activity") },
  { name: "Quiz days", icon: "calendar", href: "/admin/days", isOn: startsWith("/admin/day") },
  { name: "Questions", icon: "question", href: "/admin/questions", isOn: startsWith("/admin/questions") },
  { name: "Players", icon: "people", href: "/admin/players", isOn: startsWith("/admin/players") },
];
