// Everything the app counts. The same names are in the database, in record_activity.
export const ACTIONS = {
  open: "Opened the app",
  choose_guest: "Tapped “Continue without an account”",
  quiz_start: "Started the everyday quiz",
  quiz_finish: "Finished the everyday quiz",
  ramadan_start: "Started a Ramadan quiz",
  ramadan_finish: "Finished a Ramadan quiz",
  share: "Opened the share box",
};

export const PAGES = {
  see_home: "Home",
  see_quiz: "Quiz",
  see_ramadan: "Ramadan quiz",
  see_rooms: "Quiz rooms",
  see_leaderboard: "Leaderboard",
  see_quran: "Qur'an",
  see_memorization: "Memorization",
  see_hadith: "Daily hadith",
  see_deeds: "Daily deeds",
  see_tasbih: "Tasbih",
};

// "/quran/read" is "see_quran". null for pages that aren't counted, such as the admin's.
export function getPageAction(pathname) {
  const name = pathname.startsWith("/quiz/ramadan") ? "ramadan" : pathname.split("/")[1];
  const action = `see_${name}`;
  return action in PAGES ? action : null;
}
