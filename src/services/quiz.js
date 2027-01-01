async function readJson(response) {
  if (!response.ok) throw new Error(`Quiz request failed: ${response.status}`);
  return response.json();
}

// Returns { questions }.
async function fetchQuiz(query, { signal } = {}) {
  return readJson(await fetch(`/api/quiz?${query}`, { signal, cache: "no-store" }));
}

// Different questions each time. topic: an id from fetchQuizTopics, or nothing for a mix.
export function fetchShuffledQuiz(topic, options) {
  return fetchQuiz(topic ? `shuffled&topic=${encodeURIComponent(topic)}` : "shuffled", options);
}

// What people can choose from: [{ title, topics: [{ id, name, count }] }]
export async function fetchQuizTopics({ signal } = {}) {
  const response = await fetch("/api/quiz/topics", { signal, cache: "no-store" });
  return (await readJson(response)).groups;
}

// day: 1 to 30
export function fetchRamadanQuiz(day, options) {
  return fetchQuiz(`ramadan=${day}`, options);
}

// The topic of each open Ramadan day: { 12: "Surahs of the Qur'an" }
export async function fetchRamadanTitles({ signal } = {}) {
  const response = await fetch("/api/quiz/ramadan-days", { signal, cache: "no-store" });
  return (await readJson(response)).titles;
}

// choice is the option's place, 0 to 3, or null when time ran out.
export async function checkAnswer(questionId, choice) {
  const response = await fetch("/api/quiz/answer", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ questionId, choice }),
  });
  return readJson(response);
}
