// The sun as it stands at each prayer, over a small horizon.
const suns = {
  fajr: { x: 12, y: 17, rays: "M12 9V7M5.600 11.500 4.400 10.300M18.400 11.500l1.200-1.200", half: true, arrow: false },
  sunrise: { x: 12, y: 17, rays: "M12 8.500V6M4.900 11.100 3.200 9.400M19.100 11.100l1.700-1.700M12 3.800l-2 2M12 3.800l2 2", half: true },
  dhuhr: { x: 12, y: 9, rays: "M12 2.500V1.800M5.500 9h-.700M19.200 9h-.700M7.400 4.400l-.500-.500M16.600 4.400l.500-.500M7.400 13.600l-.500.500M16.600 13.600l.500.500" },
  asr: { x: 15.500, y: 11, rays: "M15.500 4.500v-.700M22 11h.500M9 11h-.700M10.900 6.400l-.500-.500M20.100 6.400l.500-.500" },
  maghrib: { x: 12, y: 17, rays: "M4.900 11.100 3.200 9.400M19.100 11.100l1.700-1.700M12 5v5M12 10l-2-2M12 10l2-2", half: true },
};

export function SunMark({ name, className = "size-6" }) {
  const sun = suns[name];
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.700"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {sun ? (
        <>
          {sun.half ? (
            <path d="M7.500 17.500a4.500 4.500 0 0 1 9 0z" fill="currentColor" />
          ) : (
            <circle cx={sun.x} cy={sun.y} r="3.600" fill="currentColor" />
          )}
          <path d={sun.rays} />
          <path d="M2.500 20.500h19" />
        </>
      ) : (
        <>
          <path d="M18 12.500A6.500 6.500 0 1 1 10.500 4a5.200 5.200 0 0 0 7.500 8.500z" fill="currentColor" />
          <path d="M18 4.500v3M16.500 6h3M2.500 20.500h19" />
        </>
      )}
    </svg>
  );
}
