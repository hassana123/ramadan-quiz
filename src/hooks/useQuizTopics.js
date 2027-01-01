"use client";

import { useEffect, useState } from "react";
import { fetchQuizTopics } from "@/services/quiz";

// The topics someone can choose. groups is null while they load.
export function useQuizTopics() {
  const [groups, setGroups] = useState(null);
  const [hasFailed, setHasFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetchQuizTopics({ signal: controller.signal })
      .then(setGroups)
      .catch(() => {
        if (!controller.signal.aborted) setHasFailed(true);
      });
    return () => controller.abort();
  }, [attempt]);

  function retry() {
    setHasFailed(false);
    setAttempt(attempt + 1);
  }

  return { groups, hasFailed, retry };
}
