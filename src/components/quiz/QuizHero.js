import Image from "next/image";
import prayerMat from "@/assets/onboarding/prayer-mat.png";
import { CloseButton } from "@/components/ui/CloseButton";
import { Icon } from "@/components/ui/Icon";
import { StatTile } from "./StatTile";

// The top of the quiz pages: the prayer mat, the title and three facts.
// facts: [{ icon, value, label }]. note: a smaller line under the subtitle.
// corner: something for the top right. picker: a button to show instead of the subtitle.
export function QuizHero({ title, subtitle, note, facts, home, corner, picker }) {
  return (
    <>
      <div className="flex items-center justify-between">
        <CloseButton href={home} icon="back" label="Back" />
        {corner}
      </div>
      <Image
        src={prayerMat}
        alt=""
        loading="eager"
        className="mx-auto h-auto short:-mt-8 w-[clamp(5rem,var(--screen)-39rem,min(15rem,60vw))]"
      />
      <h1 className="mt-4 short:mt-2 text-center font-heading text-[clamp(1.5rem,8vw,2.1rem)] leading-tight font-semibold">
        {title}
      </h1>
      {picker ?? <p className="mt-2 min-h-6 text-center font-heading text-sm leading-6">{subtitle}</p>}
      {note && <p className="mt-1 text-center text-sm text-mint">{note}</p>}
      <div className="mt-5 grid grid-cols-3 short:mt-3 gap-3">
        {facts.map(({ icon, value, label }) => (
          <StatTile
            key={label}
            icon={<Icon name={icon} className="size-6 text-star" />}
            value={value}
            label={label}
          />
        ))}
      </div>
    </>
  );
}
