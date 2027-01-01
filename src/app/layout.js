import { Amiri, Amiri_Quran, DM_Sans, Lexend } from "next/font/google";
import { Background } from "@/components/layout/Background";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

const lexend = Lexend({
  variable: "--font-lexend",
  subsets: ["latin"],
});

const amiri = Amiri({
  variable: "--font-amiri",
  subsets: ["arabic"],
  weight: "400",
});

// Made for the full Uthmani text with all its marks. Use it for verses.
const amiriQuran = Amiri_Quran({
  variable: "--font-amiri-quran",
  subsets: ["arabic"],
  weight: "400",
  preload: false,
});

const description =
  "Test and improve your Islamic knowledge with questions from the Quran and Hadith.";

export const metadata = {
  metadataBase: new URL("https://hallaly.vercel.app"),
  title: { default: "Hallaly", template: "%s | Hallaly" },
  description,
  // The name under the icon on an iPhone's home screen.
  appleWebApp: { title: "Hallaly", statusBarStyle: "default" },
  openGraph: {
    title: "Hallaly",
    description,
    url: "/",
    type: "website",
    images: ["/hallaly.jpg"],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport = { themeColor: "#0b3a1b" };

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${lexend.variable} ${amiri.variable} ${amiriQuran.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">
        <Background />
        {children}
      </body>
    </html>
  );
}
