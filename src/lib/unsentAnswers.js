// Answers wait here until the account has them, so a lost connection never loses a score.
// Saved as { "normal:2027-02-19": { game, answers } }, one entry for each quiz.
export const getGameKey = ({ quiz, quizDate }) => `${quiz}:${quizDate}`;

export function addUnsent(unsent, game, answers) {
  return { ...unsent, [getGameKey(game)]: { game, answers } };
}

export function removeUnsent(unsent, game) {
  const { [getGameKey(game)]: _sent, ...rest } = unsent;
  return rest;
}

// The database only takes a quiz on the day it was played, so older ones are too late.
export const getSendable = (unsent, today) =>
  Object.values(unsent).filter(({ game }) => game.playedOn === today);
