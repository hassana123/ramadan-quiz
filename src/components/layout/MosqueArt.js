import mosque from "@/assets/onboarding/mosque.svg";

// The mosque along the bottom of a green screen. Use it as the art of a NightScreen.
export function MosqueArt() {
  return (
    <div
      className="absolute inset-x-0 bottom-0 h-[206px] bg-bottom bg-repeat-x"
      style={{ backgroundImage: `url(${mosque.src})`, backgroundSize: "430px 206px" }}
    />
  );
}
