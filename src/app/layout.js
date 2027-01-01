import {
  Amiri,
  Amiri_Quran,
  DM_Sans,
  Lateef,
  Lexend,
  Noto_Naskh_Arabic,
  Scheherazade_New,
} from "next/font/google";
import { Background } from "@/components/layout/Background";
import { RoomBanner } from "@/components/rooms/RoomBanner";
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

// Other fonts people can choose for the Qur'an. They only download when someone uses them.
const scheherazade = Scheherazade_New({
  variable: "--font-scheherazade",
  subsets: ["arabic"],
  weight: "400",
  preload: false,
});

const notoNaskh = Noto_Naskh_Arabic({
  variable: "--font-noto-naskh",
  subsets: ["arabic"],
  weight: "400",
  preload: false,
});

const lateef = Lateef({
  variable: "--font-lateef",
  subsets: ["arabic"],
  weight: "400",
  preload: false,
});

const fonts = [dmSans, lexend, amiri, amiriQuran, scheherazade, notoNaskh, lateef]
  .map(({ variable }) => variable)
  .join(" ");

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
      className={`${fonts} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">
        <Background />
        <RoomBanner />
        {children}
      </body>
    </html>
  );
}
