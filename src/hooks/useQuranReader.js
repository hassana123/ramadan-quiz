"use client";

import { useState } from "react";
import { PAGES } from "@/lib/quran";
import { getPageSections, isPage } from "@/lib/reader";
import { useQuran } from "./useQuran";
import { useSurahTexts } from "./useSurahTexts";

const getNumbers = (page) => getPageSections(page).map(({ surah }) => surah.number);

// The open page and how it counts towards the goal. Render it only once today is known.
// place: "next" = the page to read now, "read" = already counted, "ahead" = further on
export function useQuranReader(openPage) {
  const quran = useQuran();
  const [page, setPage] = useState(isPage(openPage) ? openPage : quran.nextPage);
  const [turn, setTurn] = useState(null); // which way the page was turned: "next" or "back"
  const [hasFinished, setHasFinished] = useState(false);
  const { status, texts, retry } = useSurahTexts(
    getNumbers(page),
    page < PAGES ? getNumbers(page + 1) : [],
  );

  let place = "next";
  if (page < quran.nextPage) place = "read";
  else if (page > quran.nextPage) place = "ahead";

  function goTo(nextPage) {
    setTurn(nextPage > page ? "next" : "back");
    setPage(nextPage);
    setHasFinished(false);
    // Keeps the page in the address, so a refresh opens the same one.
    window.history.replaceState(null, "", `?page=${nextPage}`);
    window.scrollTo(0, 0);
  }

  function markRead() {
    quran.logPages(1);
    if (page < PAGES) goTo(page + 1);
    else setHasFinished(true);
  }

  return {
    page,
    turn,
    sections: getPageSections(page),
    status,
    texts,
    retry,
    place,
    canUndo: page === quran.nextPage - 1 && quran.pagesToday > 0,
    hasFinished,
    nextPage: quran.nextPage,
    pagesToday: quran.pagesToday,
    pagesPerDay: quran.goal.pagesPerDay,
    goTo,
    markRead,
    undo: () => quran.logPages(-1),
  };
}
