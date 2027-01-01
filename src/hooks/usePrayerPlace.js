"use client";

import { useState } from "react";
import { DEFAULT_PRAYER_SETTINGS, getNearestCity, readPrayerSettings } from "@/lib/prayerTimes";
import { STORAGE_KEYS } from "@/lib/storageKeys";
import { fetchCities } from "@/services/cities";
import { useLocalStorage } from "./useLocalStorage";

const PROBLEMS = {
  blocked: "Hallaly isn't allowed to see where you are. Choose your city instead.",
  failed: "We couldn't find where you are. Choose your city instead.",
};

const askPhone = () =>
  new Promise((resolve, reject) => {
    if (!navigator.geolocation) reject(new Error("No location"));
    else navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 15_000, maximumAge: 600_000 });
  });

// Where someone prays, and how their times are worked out. It stays on the phone.
export function usePrayerPlace() {
  const [place, setPlace] = useLocalStorage(STORAGE_KEYS.prayerPlace, null);
  const [saved, setSaved] = useLocalStorage(STORAGE_KEYS.prayerSettings, DEFAULT_PRAYER_SETTINGS);
  const [isFinding, setIsFinding] = useState(false);
  const [problem, setProblem] = useState(null);

  function choose({ name, country, lat, lng, zone }) {
    setProblem(null);
    setPlace({ name, country, lat, lng, zone });
  }

  // Gives true when it worked.
  async function findMe() {
    setIsFinding(true);
    setProblem(null);
    try {
      const { coords } = await askPhone();
      const { latitude: lat, longitude: lng } = coords;
      const city = await fetchCities().then((cities) => getNearestCity(cities, lat, lng), () => null);
      const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      choose({ name: city?.name ?? "My place", country: city?.country ?? null, lat, lng, zone });
      return true;
    } catch (error) {
      setProblem(error.code === 1 ? PROBLEMS.blocked : PROBLEMS.failed);
      return false;
    } finally {
      setIsFinding(false);
    }
  }

  return {
    place,
    settings: readPrayerSettings(saved, place),
    change: (changes) => setSaved((old) => ({ ...old, ...changes })),
    choose,
    findMe,
    isFinding,
    problem,
  };
}
