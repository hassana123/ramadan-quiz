import { Amiri, Amiri_Quran, DM_Sans, Lexend } from "next/font/google";
import { Background } from "@/components/layout/Background";
import { SITE } from "@/lib/site";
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

export const metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: SITE.headline, template: `%s | ${SITE.name}` },
  description: SITE.description,
  applicationName: SITE.name,
  // The name under the icon on an iPhone's home screen.
  appleWebApp: { title: SITE.name, statusBarStyle: "default" },
  // What people see when a link is shared. The picture is opengraph-image.jpg in this folder.
  openGraph: {
    title: SITE.headline,
    description: SITE.description,
    siteName: SITE.name,
    url: "/",
    type: "website",
    locale: "en",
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
