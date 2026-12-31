import Image from "next/image";
import lanternsLeft from "@/assets/onboarding/lanterns-left.png";
import lanternsRight from "@/assets/onboarding/lanterns-right.png";
import { cn } from "@/lib/cn";

const base = "absolute top-0 transition duration-1000 ease-out motion-reduce:transition-none";

// The lanterns in the top corners. They drop in when isVisible becomes true.
export function Lanterns({ isVisible = true, className }) {
  const hidden = !isVisible && "-translate-y-full opacity-0";

  return (
    <>
      <Image src={lanternsLeft} alt="" loading="eager" className={cn(base, "left-0", hidden, className)} />
      <Image src={lanternsRight} alt="" loading="eager" className={cn(base, "right-0", hidden, className)} />
    </>
  );
}
