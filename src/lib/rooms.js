export const ROOM_CODE_LENGTH = 6;
export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 10;
export const ROOM_SIZES = Array.from(
  { length: MAX_PLAYERS - MIN_PLAYERS + 1 },
  (_, index) => MIN_PLAYERS + index,
);

// "ab3 k9z" becomes "AB3K9Z". Codes have no I, L, O, 0 or 1, because they look alike.
export const cleanRoomCode = (text) =>
  (text ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, ROOM_CODE_LENGTH);

export const isRoomCode = (code) => /^[A-HJKMNP-Z2-9]{6}$/.test(code);

export const getRoomPath = (code) => `/rooms/play?code=${code}`;

// What the database answers, in words for the player.
const messages = {
  room_not_found: "We couldn't find that room. Check the code, or ask for a new one.",
  room_ended: "This room has ended. Thanks for playing!",
  room_started: "This game has already started. Ask the host to invite you to the next one.",
  room_full: "This room is full. Ask the host to make a bigger one.",
  not_in_room: "You're no longer in this room.",
  more_players_needed: "You need at least one more player.",
  host_only: "Only the host can do that.",
  name_needed: "Choose a name first, so the others know who you are.",
};
export const getRoomMessage = (reason) =>
  messages[reason] ?? "Something went wrong. Check your connection and try again.";

// These won't change by asking again.
export const isFinal = (reason) => 
  ["room_not_found", "room_ended", "room_started", "room_full", "not_in_room", "name_needed"].includes(reason);

// Highest points first. Players with equal points share a place.
export function rankPlayers(players) {
  return players
    .map((player) => ({
      ...player,
      place: 1 + players.filter(({ points }) => points > player.points).length,
    }))
    .sort((a, b) => a.place - b.place);
}
