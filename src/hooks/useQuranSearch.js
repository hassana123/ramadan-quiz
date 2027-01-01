"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { getSearchWords, makeIndex, searchMeanings, SHORTEST_SEARCH } from "@/lib/quranSearch";
import { fetchMeanings } from "@/services/quranText";
import { useRequest } from "./useRequest";

const ROWS = 20;

// Looks for words in the meaning of every verse.
// status: "idle" (nothing to look for yet), "loading", "ready" or "failed"
export function useQuranSearch(firstText = "") {
  const [text, setText] = useState(firstText);
  const [rows, setRows] = useState(ROWS);
  const wanted = useDeferredValue(text);
  const { status, data, reload } = useRequest("meanings", fetchMeanings);
  const index = useMemo(() => data && makeIndex(data), [data]);
  const found = useMemo(
    () => (index ? searchMeanings({ index, verses: data }, wanted) : []),
    [index, data, wanted],
  );

  return {
    text,
    change(next) {
      setText(next);
      setRows(ROWS);
    },
    status: text.trim().length < SHORTEST_SEARCH ? "idle" : status,
    words: getSearchWords(wanted),
    total: found.length,
    results: found.slice(0, rows),
    showMore: found.length > rows ? () => setRows(rows + ROWS) : null,
    retry: reload,
  };
}
