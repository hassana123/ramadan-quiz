// A small view through a mosque's window, for each group of duas.
const ARCH = "M0 200V82C0 44 42 32 80 0c38 32 80 44 80 82v118z";

const skies = {
  morning: ["#2a5f4b", "#f0bd78"],
  evening: ["#3b3a22", "#d9863a"],
  fasting: ["#11291f", "#8a5a1f"],
  travel: ["#14513d", "#9fd3bd"],
  illness: ["#0b4d32", "#7fbf8f"],
  worry: ["#10302a", "#4f8a78"],
  sleep: ["#02160b", "#2d6d4f"],
  saved: ["#372800", "#b07a16"],
};

const Stars = ({ spots }) => spots.map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#fff" opacity="0.800" />);
const Hills = ({ back = "#1c6b48", front = "#0b4d32" }) => (
  <>
    <path d="M0 158c30-22 58-20 84-6s52 8 76-8v56H0z" fill={back} />
    <path d="M0 176c36-16 70-2 100 2s44-6 60-12v34H0z" fill={front} />
  </>
);
const Mosque = ({ x = 80, y = 176, fill = "#07331f" }) => (
  <g fill={fill} transform={`translate(${x} ${y})`}>
    <path d="M-30 24V2h60v22z" />
    <path d="M0-34c3 6 22 14 22 28 0 4-2 8-4 10h-36c-2-2-4-6-4-10 0-14 19-22 22-28z" />
    <path d="M-44 24v-50l4-9 4 9v50zM36 24v-50l4-9 4 9v50z" />
  </g>
);

const scenes = {
  morning: (
    <>
      <g stroke="#ffc800" strokeWidth="3" strokeLinecap="round" opacity="0.700">
        <path d="M80 84V68M46 98 34 86M114 98l12-12M34 128H18M126 128h16" />
      </g>
      <circle cx="80" cy="130" r="30" fill="#ffc800" />
      <circle cx="72" cy="122" r="14" fill="#fff" opacity="0.350" />
      <Hills />
    </>
  ),
  evening: (
    <>
      <circle cx="112" cy="140" r="26" fill="#ffb547" />
      <Stars spots={[[44, 76, 1.5], [72, 54, 2], [104, 72, 1.5]]} />
      <path d="M0 160h160v40H0z" fill="#07331f" />
      <Mosque x={62} y={154} />
    </>
  ),
  fasting: (
    <>
      <path d="M92 84a24 24 0 1 1-26-32 20 20 0 0 0 26 32z" fill="#ffc800" />
      <Stars spots={[[36, 96, 1.5], [118, 62, 2], [124, 104, 1.5]]} />
      <ellipse cx="80" cy="182" rx="58" ry="12" fill="#07331f" />
      <path d="M36 164h88c0 16-18 24-44 24s-44-8-44-24z" fill="#d5eae6" />
      <g fill="#7a3b12">
        <ellipse cx="58" cy="160" rx="13" ry="8" transform="rotate(-18 58 160)" />
        <ellipse cx="82" cy="154" rx="13" ry="8" transform="rotate(8 82 154)" />
        <ellipse cx="104" cy="161" rx="13" ry="8" transform="rotate(20 104 161)" />
      </g>
      <path d="M52 156c4-2 8-2 11-1M76 150c4-1 8 0 11 2M99 155c4 1 7 3 9 6" stroke="#d9863a" strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M36 165h88" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  travel: (
    <>
      <circle cx="116" cy="86" r="14" fill="#ffc800" />
      <path d="M26 104c0-8 12-10 15-3 8-3 14 2 12 8H24c-4-1-3-5 2-5z" fill="#fff" opacity="0.800" />
      <Hills />
      <path d="M62 200c4-16 30-18 24-30-3-7-14-8-10-16l6-4c-2 8 16 8 20 18 6 14-12 16-10 32z" fill="#ffe8a3" />
      <path d="M118 162v-18M118 146c-8-6-14-2-16 2M118 146c8-6 14-2 16 2M118 145c-3-8-9-9-12-7M118 145c3-8 9-9 12-7" stroke="#07331f" strokeWidth="3" strokeLinecap="round" fill="none" />
    </>
  ),
  illness: (
    <>
      <circle cx="80" cy="104" r="40" fill="#fff" opacity="0.140" />
      <path d="M80 140s-32-18-32-40a17 17 0 0 1 32-9 17 17 0 0 1 32 9c0 22-32 40-32 40z" fill="#ffc800" />
      <path d="M56 106h12l6-12 10 22 6-10h14" stroke="#0b3a1b" strokeWidth="3.500" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M0 200c6-26 34-34 46-22 4-16 24-18 34-6 10-12 30-10 34 6 12-12 40-4 46 22z" fill="#0b4d32" />
    </>
  ),
  worry: (
    <>
      <path d="M62 112 34 200h92L98 112z" fill="#ffc800" opacity="0.350" />
      <circle cx="98" cy="84" r="18" fill="#ffc800" />
      <path d="M40 116a16 16 0 0 1 4-31 24 24 0 0 1 45-5 18 18 0 0 1 27 17 10 10 0 0 1-2 19z" fill="#e6efe8" />
      <path d="M50 130l-4 10M70 130l-4 10M90 130l-4 10M110 130l-4 10" stroke="#d5eae6" strokeWidth="3" strokeLinecap="round" />
      <path d="M0 176c36-16 70-2 100 2s44-6 60-12v34H0z" fill="#07331f" />
    </>
  ),
  sleep: (
    <>
      <path d="M104 96a30 30 0 1 1-32-40 25 25 0 0 0 32 40z" fill="#ffe8a3" />
      <Stars spots={[[34, 92, 2], [112, 58, 2.5], [128, 104, 1.5], [52, 128, 1.5], [96, 128, 2]]} />
      <path d="M0 160h160v40H0z" fill="#07331f" />
      <Mosque x={80} y={160} fill="#0b4d32" />
    </>
  ),
  saved: (
    <>
      <circle cx="80" cy="110" r="42" fill="#fff" opacity="0.120" />
      <path d="M62 76h36v66L80 128l-18 14z" fill="#ffc800" />
      <path d="M0 176c36-16 70-2 100 2s44-6 60-12v34H0z" fill="#473a00" />
    </>
  ),
};

export function ArchScene({ name, className }) {
  const [top, bottom] = skies[name];
  return (
    <svg viewBox="-4 -5 168 206" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`arch-${name}`} x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
        <clipPath id={`frame-${name}`}>
          <path d={ARCH} />
        </clipPath>
      </defs>
      <g clipPath={`url(#frame-${name})`}>
        <rect width="160" height="200" fill={`url(#arch-${name})`} />
        {scenes[name]}
      </g>
      <path d={ARCH} className="fill-none stroke-gold" strokeWidth="3" />
    </svg>
  );
}
