"use client"; // Next.js needs this here

import { Crash } from "@/components/layout/Crash";
import "./globals.css";

// Shown when the layout itself broke, so it makes the whole document.
export default function GlobalError() {
  return (
    <html lang="en" className="h-full">
      <body className="flex min-h-full flex-col font-sans">
        <title>Something went wrong | Hallaly</title>
        <Crash />
      </body>
    </html>
  );
}
