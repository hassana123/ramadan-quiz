import { createClient } from "@/lib/supabase/client";

// Every error's message is the database's own short reason, such as "room_full".
async function call(name, values) {
  const { data, error } = await createClient().rpc(name, values);
  if (error) throw new Error(error.message);
  return data;
}

// Our own server picks the questions, so not even the host sees them early.
async function post(body) {
  const response = await fetch("/api/rooms", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const answer = await response.json();
  if (!response.ok) throw new Error(answer.error);
  return answer;
}

// most: how many people can play. Returns the new room's code.
export const createRoom = async (most) => (await post({ most })).code;
// The same people play again with new questions.
export const restartRoom = (code) => post({ code });

// These return the room as this player sees it. See show_room in supabase/migrations.
export const joinRoom = (code) => call("join_room", { room_code: code });
export const fetchRoom = (code) => call("room_state", { room_code: code });
export const startRoom = (code) => call("start_room", { room_code: code });
export const answerRoom = (code, number, choice) =>
  call("answer_room", { room_code: code, question_number: number, answer: choice });
export const leaveRoom = (code) => call("leave_room", { room_code: code });
// Closes it for everyone. Only its creator can.
export const endRoom = (code) => call("end_room", { room_code: code });
// The room this player is still in, or null. See my_room in supabase/migrations.
export const fetchMyRoom = () => call("my_room");

// { id, question, options }
export async function fetchRoomQuestion(id) {
  const response = await fetch(`/api/rooms/question?id=${encodeURIComponent(id)}`);
  if (!response.ok) throw new Error(`Question didn't load: ${response.status}`);
  return response.json();
}

// Players tell each other when something changed, so everyone asks for the room at once.
// The message holds nothing else: what counts always comes from the database.
export function listenToRoom(code, onChange) {
  const supabase = createClient();
  const channel = supabase
    .channel(`room:${code}`)
    .on("broadcast", { event: "changed" }, onChange)
    .subscribe();
  let isOpen = true;
  return {
    tellOthers() {
      if (isOpen && channel.state === "joined") {
        channel.send({ type: "broadcast", event: "changed", payload: {} });
      }
    },
    stop() {
      isOpen = false;
      supabase.removeChannel(channel);
    },
  };
}
