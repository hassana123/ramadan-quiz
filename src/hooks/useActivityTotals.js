"use client";

import { fetchActivity } from "@/services/admin";
import { useRequest } from "./useRequest";
import { useToday } from "./useToday";

export function useActivityTotals() {
  const today = useToday();
  const { data, ...request } = useRequest(today, () => fetchActivity(today));
  return { ...request, activity: data };
}
