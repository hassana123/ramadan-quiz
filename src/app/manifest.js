export default function manifest() {
  return {
    name: "Hallaly",
    short_name: "Hallaly",
    description:
      "Test and improve your Islamic knowledge with questions from the Quran and Hadith.",
    start_url: "/",
    display: "standalone",
    background_color: "#fcfefe",
    theme_color: "#0b3a1b",
    icons: [
      { src: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icons/icon-maskable-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
