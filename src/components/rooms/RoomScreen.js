import { NightScreen } from "@/components/layout/NightScreen";

// A lamp-lit wall with a pattern of eight-pointed stars, behind every room page.
function RoomArt() {
  return (
    <>
      <div className="absolute inset-0 bg-star-tiles mask-[linear-gradient(black,transparent_75%)]" />
      <div className="absolute inset-x-0 top-0 h-96 bg-[radial-gradient(closest-side_at_50%_35%,rgb(255_200_0/0.2),transparent)]" />
    </>
  );
}

export function RoomScreen(props) {
  return <NightScreen art={<RoomArt />} {...props} />;
}
