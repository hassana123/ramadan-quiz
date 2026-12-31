import { RoomPage } from "@/components/rooms/RoomPage";

export const metadata = {
  title: "Quiz room",
  description: "You're invited to a live quiz on Hallaly. The first right answer gets the points.",
};

export default function Page() {
  return <RoomPage />;
}
