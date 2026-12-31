"use client";

import { fetchOverview } from "@/services/admin";
import { useRequest } from "./useRequest";
import { useToday } from "./useToday";

export function useOverview() {
  const today = useToday();
  const { data, ...request } = useRequest(today, () => fetchOverview(today));
  return { ...request, overview: data };
}
