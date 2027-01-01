"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { acceptInstallOffer, getInstallWay, listenToInstall } from "@/lib/install";
import { STORAGE_KEYS } from "@/lib/storageKeys";
import { useLocalStorage } from "./useLocalStorage";

const WAIT_MS = 1500; // lets people see the page first
const QUIET_MS = 14 * 24 * 60 * 60 * 1000; // after closing it, it stays away for two weeks

// const install = useInstall({ opensByItself: true });
// {install.way && <button onClick={install.open}>Get the app</button>}
// <InstallSheet {...install.sheet} />
// way is null when the app is installed, or can't be.
export function useInstall({ opensByItself = false } = {}) {
  const way = useSyncExternalStore(listenToInstall, getInstallWay, () => null);
  const [closedAt, setClosedAt] = useLocalStorage(STORAGE_KEYS.installClosed, 0);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!opensByItself || !way || Date.now() - closedAt < QUIET_MS) return;
    if (!window.matchMedia("(pointer: coarse)").matches) return; // phones and tablets only
    const timer = setTimeout(() => setIsOpen(true), WAIT_MS);
    return () => clearTimeout(timer);
  }, [opensByItself, way, closedAt]);

  function close() {
    setIsOpen(false);
    setClosedAt(Date.now());
  }

  return {
    way,
    open: () => setIsOpen(true),
    sheet: {
      way,
      isOpen: isOpen && way !== null,
      onClose: close,
      onInstall() {
        acceptInstallOffer().catch(() => {});
        close();
      },
    },
  };
}
