import { toDayNumber } from "./dates";
import { getSurah } from "./quran";
import { getStreak } from "./streak";

// What is saved: surahs: [{ number: 112, learned: [1, 2], reviewedOn: "2027-02-08" }]
// and days: the days something was learned or reviewed.
export const EMPTY_PROGRESS = { surahs: [], days: [] };

// Short surahs that suit a first try.
export const GOOD_TO_START = [1, 112, 113, 114, 108, 103];

export const TIPS = [
  "Listen a few times, then hide some words.",
  "Repeat it from memory three times before you move on.",
  "Say the whole verse, then check yourself.",
];

function describe({ number, learned, reviewedOn }) {
  const surah = getSurah(number);
  return { ...surah, learned, reviewedOn, isDone: learned.length >= surah.verses };
}

// The surah that has waited longest since its last review. Nothing is due on the same day.
function getReview(surahs, today) {
  return surahs
    .filter(({ learned, reviewedOn }) => learned.length > 0 && reviewedOn < today)
    .sort((a, b) => a.reviewedOn.localeCompare(b.reviewedOn))[0];
}

export function getMemorization({ surahs: saved, days }, today) {
  const surahs = saved.map(describe);
  const unfinished = surahs.filter(({ isDone }) => !isDone);
  return {
    surahs,
    surahsLearned: surahs.length - unfinished.length,
    versesLearned: surahs.reduce((sum, { learned }) => sum + learned.length, 0),
    streak: today ? getStreak(days, today) : 0,
    review: today ? getReview(surahs, today) : undefined,
    next: unfinished.find(({ learned }) => learned.length > 0) ?? unfinished[0],
  };
}

export function formatReviewed(reviewedOn, today) {
  const days = toDayNumber(today) - toDayNumber(reviewedOn);
  return days === 1 ? "last reviewed yesterday" : `last reviewed ${days} days ago`;
}

function touch(progress, number, today, learned) {
  const old = progress.surahs.find((surah) => surah.number === number) ?? { number, learned: [] };
  const updated = {
    ...old,
    learned: [...new Set([...old.learned, ...learned])].sort((a, b) => a - b),
    reviewedOn: today,
  };
  const isNew = !progress.surahs.some((surah) => surah.number === number);
  return {
    surahs: isNew
      ? [...progress.surahs, updated]
      : progress.surahs.map((surah) => (surah.number === number ? updated : surah)),
    days: progress.days.includes(today) ? progress.days : [...progress.days, today],
  };
}

export function learnVerse(progress, { number, verse, today }) {
  return touch(progress, number, today, [verse]);
}

export function finishReview(progress, { number, today }) {
  return touch(progress, number, today, []);
}

export function addSurah(progress, number) {
  if (progress.surahs.some((surah) => surah.number === number)) return progress;
  return { ...progress, surahs: [...progress.surahs, { number, learned: [], reviewedOn: null }] };
}

// Only a surah with nothing learned yet can be taken off, so no progress is lost.
export function removeSurah(progress, number) {
  return {
    ...progress,
    surahs: progress.surahs.filter(
      (surah) => surah.number !== number || surah.learned.length > 0,
    ),
  };
}

// What a session covers. A review goes through the learned verses. Otherwise it is the whole
// surah, starting at the first verse still to learn.
export function getSession(surah, learned, wantsReview) {
  const all = Array.from({ length: surah.verses }, (_, index) => index + 1);
  if (learned.length > 0 && (wantsReview || learned.length >= surah.verses)) {
    return { verses: learned, start: 0, isReview: true };
  }
  return { verses: all, start: all.findIndex((verse) => !learned.includes(verse)), isReview: false };
}

// The next verse to learn after this one, or an earlier one that was skipped. -1 = none left.
export function getNextToLearn(verses, learned, position) {
  const isLeft = (verse, index) => index !== position && !learned.includes(verse);
  const after = verses.findIndex((verse, index) => index > position && isLeft(verse, index));
  return after === -1 ? verses.findIndex(isLeft) : after;
}
