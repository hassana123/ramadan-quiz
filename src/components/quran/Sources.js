import { RECITERS } from "@/lib/listening";

const link = "underline underline-offset-2";

// Credits we must show for the text, meaning and audio. See public/quran-text/LICENSE.txt.
// reciter: the full name of who is heard.
export function Sources({ reciter = RECITERS[0].name, hasAudio = true, hasTransliteration = hasAudio }) {
  return (
    <p className="text-center text-xs leading-5 opacity-70">
      Qur&apos;an text{hasTransliteration && " and transliteration"}:{" "}
      <a className={link} href="https://tanzil.net">
        Tanzil
      </a>
      . Meaning: Rowwad Translation Center, version 1.0.22,{" "}
      <a className={link} href="https://quranenc.com/en/browse/english_rwwad">
        QuranEnc.com
      </a>
      .
      {hasAudio && (
        <>
          {" "}
          Recitation: {reciter}, from{" "}
          <a className={link} href="https://alquran.cloud">
            AlQuran Cloud
          </a>
          .
        </>
      )}
    </p>
  );
}
