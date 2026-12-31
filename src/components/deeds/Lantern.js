import { cn } from "@/lib/cn";

// A small lantern. It glows when its deed is done.
export function Lantern({ isLit, className }) {
  return (
    <svg viewBox="0 0 40 62" className={cn("overflow-visible", className)} aria-hidden="true">
      {isLit && <circle cx="20" cy="36" r="27" className="fill-star/25 motion-safe:animate-pop" style={{ transformOrigin: "20px 36px", filter: "blur(5px)" }} />}
      <circle cx="20" cy="5" r="3.5" fill="none" strokeWidth="2" className={isLit ? "stroke-gold" : "stroke-white/60"} />
      <path d="M12 18c0-6 4-9 8-9s8 3 8 9zM12 54h16l2 5H10z" className={isLit ? "fill-coin" : "fill-white/35"} />
      <path
        d="M9 20h22l3 16-3 16H9L6 36z"
        strokeWidth="2"
        className={isLit ? "fill-star stroke-coin transition-colors duration-700" : "fill-white/10 stroke-white/60"}
      />
      <path
        d="M16 20l-2 16 2 16M24 20l2 16-2 16"
        fill="none"
        strokeWidth="1.5"
        className={isLit ? "stroke-coin" : "stroke-white/35"}
      />
      {isLit && <path d="M20 28c4 5 4.500 7.500 4.500 9.500a4.500 4.500 0 0 1-9 0c0-2 .500-4.500 4.500-9.500z" className="fill-white" />}
    </svg>
  );
}
