"use client";

import { fetchDayResults } from "@/services/admin";
import { useRequest } from "./useRequest";

// How many people played each Ramadan day: { 12: { players, average } }. {} until it is known.
export function useDayResults(year) {
  return useRequest(year, () => fetchDayResults(year)).data ?? {};
}
