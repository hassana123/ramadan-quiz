"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

// Reads a value from the address, such as "failed" from /?signin=failed.
// It reads once when the page opens. For live changes use Next's useSearchParams.
export function useQueryParam(name) {
  return useSyncExternalStore(
    subscribe,
    () => new URLSearchParams(window.location.search).get(name),
    () => null,
  );
}
