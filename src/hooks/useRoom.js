"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { isFinal } from "@/lib/rooms";
import {
  answerRoom,
  endRoom,
  fetchRoom,
  joinRoom,
  leaveRoom,
  listenToRoom,
  restartRoom,
  startRoom,
} from "@/services/rooms";

const ASK_EVERY_MS = 1000;

// Joins a room and keeps it up to date. The database runs the game: this only shows it.
// room is null until it is known. receivedAt says when, for counting down between updates.
// problem: why the room can't be shown. actionProblem: why the last button didn't work.
export function useRoom(code) {
  const [{ room, receivedAt }, setCurrent] = useState({ room: null, receivedAt: 0 });
  const [problem, setProblem] = useState(null);
  const [actionProblem, setActionProblem] = useState(null);
  const [isBusy, setIsBusy] = useState(false);
  const line = useRef(null);
  const asked = useRef(0);
  const shown = useRef(0);

  // Answers can come back in another order. An older one never replaces a newer one.
  const ask = useCallback(async (request) => {
    asked.current += 1;
    const turn = asked.current;
    const next = await request();
    if (turn < shown.current) return;
    shown.current = turn;
    setCurrent({ room: next, receivedAt: performance.now() });
    setProblem(null);
  }, []);

  useEffect(() => {
    let timer;
    let isMounted = true;
    let hasJoined = false;

    async function update() {
      try {
        await ask(() => (hasJoined ? fetchRoom(code) : joinRoom(code)));
        if (!hasJoined) line.current?.tellOthers();
        hasJoined = true;
      } catch ({ message }) {
        if (!isMounted) return;
        // It was there a moment ago, so its creator has ended it.
        setProblem(hasJoined && message === "room_not_found" ? "room_ended" : message);
        if (isFinal(message)) return; // no more asking
      }
      if (isMounted) timer = setTimeout(update, ASK_EVERY_MS);
    }

    line.current = listenToRoom(code, () => {
      if (hasJoined) ask(() => fetchRoom(code)).catch(() => {}); // the next update tries again
    });
    update();
    return () => {
      isMounted = false;
      clearTimeout(timer);
      line.current.stop();
    };
  }, [code, ask]);

  async function act(request) {
    setIsBusy(true);
    setActionProblem(null);
    try {
      await ask(request);
      line.current?.tellOthers();
    } catch ({ message }) {
      setActionProblem(message);
    }
    setIsBusy(false);
  }

  return {
    room,
    receivedAt,
    problem,
    actionProblem,
    isBusy,
    start: () => act(() => startRoom(code)),
    answer: (number, choice) => act(() => answerRoom(code, number, choice)),
    playAgain: () => act(() => restartRoom(code)),
    end: () => endRoom(code).catch(() => {}),
    async leave() {
      await leaveRoom(code).catch(() => {}); // they are counted as gone after a few seconds anyway
      line.current?.tellOthers();
    },
  };
}
