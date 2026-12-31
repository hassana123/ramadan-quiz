import Image from "next/image";
import moon from "@/assets/onboarding/moon.png";

export function Countdown({ days, event }) {
  return (
    <div className="flex items-center justify-between gap-2 bg-night-sky py-2 pr-3 pl-5 text-white">
      <p>
        <span className="block font-heading text-3xl font-semibold text-star">{days}</span>
        <span className="text-sm">
          {days === 1 ? "day" : "days"} to {event}
        </span>
      </p>
      <Image src={moon} alt="" className="w-24" />
    </div>
  );
}
