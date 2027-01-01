// Badges for quiz points, from the first to the last. icon is a name from Icon.
export const BADGES = [
  { name: "First steps", points: 100, icon: "flag" },
  { name: "Curious mind", points: 300, icon: "question" },
  { name: "Keen learner", points: 750, icon: "book" },
  { name: "Steady flame", points: 1500, icon: "flame" },
  { name: "Bright star", points: 3000, icon: "star" },
  { name: "Quiz champion", points: 6000, icon: "trophy" },
  { name: "Hallaly legend", points: 10000, icon: "crown" },
];

// next: the badge to aim for, or undefined when all are earned.
// toNext: how far along it is, 0 to 1, counting from the badge before it.
export function getBadgeProgress(points) {
  const badges = BADGES.map((badge) => ({ ...badge, isEarned: points >= badge.points }));
  const earned = badges.filter(({ isEarned }) => isEarned);
  const next = badges[earned.length];
  const from = earned.at(-1)?.points ?? 0;
  return {
    badges,
    earnedCount: earned.length,
    next,
    toNext: next ? (points - from) / (next.points - from) : 1,
  };
}

// The best badge that these points have just reached, or undefined.
export const getNewBadge = (total, gained) =>
  BADGES.filter(({ points }) => points <= total && points > total - gained).at(-1);
