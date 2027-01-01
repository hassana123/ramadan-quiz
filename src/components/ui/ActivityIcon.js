// The round pictures for each activity, from the design.
const pictures = {
  quiz: (
    <>
      <path d="M17 20h34a5 5 0 0 1 5 5v18a5 5 0 0 1-5 5H36l-9 8v-8H17a5 5 0 0 1-5-5V25a5 5 0 0 1 5-5z" className="fill-night" />
      <path d="M29.5 30.2a4.7 4.7 0 1 1 6.8 4.2c-1.5.8-2.2 1.6-2.2 3.2" className="fill-none stroke-star" strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="34" cy="42.5" r="2" className="fill-star" />
    </>
  ),
  memorization: (
    <>
      <rect x="19" y="14" width="31" height="40" rx="4" className="fill-leaf" />
      <path d="M19 48a5 5 0 0 1 5-5h26v11H24a5 5 0 0 1-5-6z" className="fill-white" />
      <path d="M23 14h23a4 4 0 0 1 4 4v26H24a5 5 0 0 0-5 5V18a4 4 0 0 1 4-4z" className="fill-night" />
      <path d="M39 14h7v15l-3.5-3-3.5 3z" className="fill-star" />
      <path d="M25 35h13" className="stroke-white" strokeWidth="2.4" strokeLinecap="round" />
    </>
  ),
  tasbih: (
    <>
      <circle cx="34" cy="28" r="15" className="fill-none stroke-night" strokeWidth="7.5" strokeDasharray="0 9.425" strokeLinecap="round" />
      <circle cx="34" cy="43.5" r="4.6" className="fill-star" />
      <path d="M34 48v4M34 52l-4 8M34 52v8M34 52l4 8" className="stroke-night" strokeWidth="2.2" strokeLinecap="round" />
    </>
  ),
  quran: (
    <>
      <path d="M20 58 44 42M48 58 24 42" className="stroke-star" strokeWidth="5" strokeLinecap="round" />
      <path d="M11 21c9-3 17-2 23 3 6-5 14-6 23-3v23c-9-3-17-2-23 3-6-5-14-6-23-3z" className="fill-night" />
      <path d="M15 23c7-1.7 13-.8 17.5 2.8v15.4C27.5 38.5 21.5 38 15 39zM53 23c-7-1.7-13-.8-17.5 2.8v15.4C40.5 38.5 46.5 38 53 39z" className="fill-white" />
    </>
  ),
  deed: (
    <path d="M34 47S20 39 20 29.5A7.5 7.5 0 0 1 34 25.5a7.5 7.5 0 0 1 14 4C48 39 34 47 34 47z" className="fill-none stroke-night" strokeWidth="3.4" strokeLinejoin="round" />
  ),
  hadith: (
    <>
      <path d="M22 14h24a4 4 0 0 1 4 4v32a4 4 0 0 1-4 4H22a4 4 0 0 1-4-4V18a4 4 0 0 1 4-4z" className="fill-night" />
      <path d="M25 33h6l2-9h-7v8h3zM37 33h6l2-9h-7v8h3z" className="fill-star" />
      <path d="M25 41h18M25 47h11" className="stroke-white" strokeWidth="2.6" strokeLinecap="round" />
    </>
  ),
  prayer: (
    <>
      <path d="M12 46a22 22 0 0 1 44 0" className="fill-none stroke-night" strokeWidth="3.2" strokeDasharray="0.1 6.5" strokeLinecap="round" />
      <path d="M25 46a9 9 0 0 1 18 0z" className="fill-star" />
      <path d="M34 32v-4M23.5 36l-2.800-2.800M44.500 36l2.800-2.800" className="stroke-star" strokeWidth="3" strokeLinecap="round" />
      <path d="M12 47.500h44M20 54h28" className="stroke-night" strokeWidth="3.6" strokeLinecap="round" />
    </>
  ),
  qibla: (
    <>
      <circle cx="34" cy="34" r="20" className="fill-night" />
      <circle cx="34" cy="34" r="15.500" className="fill-none stroke-white/35" strokeWidth="1.5" strokeDasharray="1 4" />
      <path d="M34 19 40 34H28z" className="fill-star" />
      <path d="M34 49 28 34h12z" className="fill-white" />
      <circle cx="34" cy="34" r="2.6" className="fill-night" />
    </>
  ),
  fasting: (
    <>
      <path d="M43 42A17 17 0 1 1 30 15a14 14 0 0 0 13 27z" className="fill-star" />
      <path d="M18 46h34c0 7-7 11-17 11s-17-4-17-11z" className="fill-night" />
      <ellipse cx="44" cy="41" rx="6.500" ry="4" transform="rotate(14 44 41)" className="fill-coin-dark" />
      <ellipse cx="35" cy="43" rx="6.500" ry="4" transform="rotate(-12 35 43)" className="fill-coffee" />
    </>
  ),
  dua: (
    <>
      <path d="M33 54c-10 0-17-5-18-15l-1-15c0-3 4-3.500 5-.500l3 11 1-15c.300-3.300 5-3.300 5.200 0L30 36c2 2 3 5 3 8z" className="fill-night" />
      <path d="M35 54c10 0 17-5 18-15l1-15c0-3-4-3.500-5-.500l-3 11-1-15c-.300-3.300-5-3.300-5.200 0L38 36c-2 2-3 5-3 8z" className="fill-leaf-dark" />
      <path d="m34 10 1.600 4.400L40 16l-4.400 1.600L34 22l-1.600-4.400L28 16l4.400-1.600z" className="fill-star" />
    </>
  ),
  friends: (
    <>
      <circle cx="45" cy="26" r="6.5" className="fill-star" />
      <path d="M34 50c0-9 4-14 11-14s11 5 11 14z" className="fill-star" />
      <circle cx="27" cy="24" r="8" className="fill-night" />
      <path d="M12 52c0-11 6-17 15-17s15 6 15 17z" className="fill-night" />
    </>
  ),
  badges: (
    <>
      <path d="M25 36 20 57l14-7 14 7-5-21z" className="fill-star" />
      <circle cx="34" cy="28" r="16" className="fill-night" />
      <path d="m34 18 3 6.300 6.900.900-5 4.800 1.200 6.800L34 33.500l-6.100 3.300 1.200-6.800-5-4.800 6.900-.900z" className="fill-star" />
    </>
  ),
};

export function ActivityIcon({ name, className = "size-17" }) {
  return (
    <svg viewBox="0 0 68 68" className={className} aria-hidden="true">
      <circle cx="34" cy="34" r="34" className="fill-mist" />
      {pictures[name]}
    </svg>
  );
}
