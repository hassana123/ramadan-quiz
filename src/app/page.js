import Image from "next/image";
import { getReadyQuestions } from "@/lib/questions";

// Placeholder home page. Replace it with the new design.
export default function Home() {
  const count = getReadyQuestions().length.toLocaleString("en");

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-16 text-center">
      <Image src="/icons/icon-192x192.png" alt="" width={96} height={96} preload />
      <h1 className="font-display text-5xl text-brand-dark">Hallaly</h1>
      <p>{count} questions ready</p>
    </main>
  );
}
