import { Button } from "@/components/ui/Button";

// Where someone is, and the button that takes them on. Used for reading and for memorizing.
// share: how much is done, from 0 to 1, with shareText saying it in words.
export function ContinueCard({ label, surah, detail, share, shareText, action, href, children }) {
  return (
    <section
      aria-label={label}
      className="relative isolate overflow-hidden rounded-[28px] bg-hadith p-5 text-white shadow-[0_14px_30px_rgb(2_39_14/0.28),inset_0_1px_0_rgb(255_255_255/0.2)]"
    >
      <div
        aria-hidden="true"
        className="absolute -top-16 -right-16 -z-10 size-52 rounded-full bg-[radial-gradient(closest-side,rgb(255_200_0/0.22),transparent)]"
      />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[0.8125rem] font-medium text-mint">{label}</p>
          <h2 className="mt-1 font-heading text-2xl leading-8 font-medium">{surah.name}</h2>
          <p className="text-sm leading-5.5 text-mint">{detail}</p>
        </div>
        <span lang="ar" dir="rtl" className="shrink-0 font-arabic text-[2.1rem] leading-[1.5] text-star">
          {surah.arabic}
        </span>
      </div>
      <div aria-hidden="true" className="mt-4 h-2 overflow-hidden rounded-full bg-black/30">
        <div
          className="h-full rounded-full bg-linear-to-r from-gold to-star transition-all duration-500"
          style={{ width: `${Math.min(1, share) * 100}%` }}
        />
      </div>
      <p className="mt-2 text-xs text-mint">{shareText}</p>
      <Button variant="gold" fullWidth href={href} className="mt-4">
        {action}
      </Button>
      {children}
    </section>
  );
}
