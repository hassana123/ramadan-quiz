import { Irish_Grover, Montserrat } from "next/font/google";
import "./globals.css";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
});

const irishGrover = Irish_Grover({
  variable: "--font-irish-grover",
  weight: "400",
  subsets: ["latin"],
});

const description =
  "Test and improve your Islamic knowledge with questions from the Quran and Hadith.";

export const metadata = {
  metadataBase: new URL("https://hallaly.vercel.app"),
  title: { default: "Hallaly", template: "%s | Hallaly" },
  description,
  openGraph: {
    title: "Hallaly",
    description,
    url: "/",
    type: "website",
    images: ["/hallaly.jpg"],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport = { themeColor: "#618264" };

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${montserrat.variable} ${irishGrover.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">{children}</body>
    </html>
  );
}
