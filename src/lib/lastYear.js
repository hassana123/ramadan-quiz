import "server-only";
import { cacheLife } from "next/cache";

// Ramadan 2026's scores, in the old app's Firestore. Shown until this year's Ramadan starts.
// After that, this file, its API route and the "last year" text can go.
const SCORES =
  "https://firestore.googleapis.com/v1/projects/ramadan-quiz-2f92c/databases/(default)/documents/LeaderBoard?pageSize=300";
const LONGEST_NAME = 30;

// Players with equal points share a place.
function addPlaces(players) {
  const sorted = [...players].sort((a, b) => b.points - a.points || a.username.localeCompare(b.username));
  return sorted.map((player) => ({
    ...player,
    place: sorted.findIndex(({ points }) => points === player.points) + 1,
  }));
}

// Highest points first, or null when Firestore can't be read.
export async function getLastYearPlayers() {
  "use cache";
  try {
    const response = await fetch(SCORES);
    if (!response.ok) throw new Error(`Firestore answered ${response.status}`);
    const { documents = [] } = await response.json();
    cacheLife("days");
    return addPlaces(
      documents.map(({ name, fields }) => ({
        id: name.split("/").at(-1),
        username: fields.name.stringValue.trim().slice(0, LONGEST_NAME),
        points: Number(fields.score.integerValue),
      })),
    );
  } catch {
    cacheLife("minutes"); // try again soon
    return null;
  }
}
