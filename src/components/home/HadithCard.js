"use client";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ShareSheet } from "@/components/ui/ShareSheet";
import { useShare } from "@/hooks/useShare";
import { getHadithShare, HADITH_INTRO } from "@/lib/hadith";

export function HadithCard({ hadith }) {
  const share = useShare();

  return (
    <Card tone="night" className="flex min-h-55 flex-col px-4.5 py-5 shadow-md">
      <h2 className="font-black uppercase">Hadith of the day</h2>
      <p className="mt-3 text-sm font-bold">{HADITH_INTRO}</p>
      <p lang="ar" dir="rtl" className="my-2 font-arabic text-[1.35rem] leading-[1.8]">
        {hadith.arabic}
      </p>
      <blockquote className="text-sm leading-5.5 tracking-wide italic">
        &quot;{hadith.text}&quot;
      </blockquote>
      <p className="text-sm font-bold">({hadith.source})</p>
      <div className="mt-auto flex gap-3 pt-3">
        <Button variant="leaf" className="text-sm" onClick={() => share.open(getHadithShare(hadith))}>
          Share hadith
        </Button>
      </div>
      <ShareSheet {...share.sheet} />
    </Card>
  );
}
