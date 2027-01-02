"use client"; // Next.js needs this here

import { Crash } from "@/components/layout/Crash";

// Shown in place of a page that broke.
export default function ErrorPage() {
  return <Crash />;
}
