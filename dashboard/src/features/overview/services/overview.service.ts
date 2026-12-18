import { ENDPOINTS } from "@/constants/endpoints";
import { api } from "@/lib/api";
import type { Overview } from "../types";

export async function getOverview(): Promise<Overview> {
  const result = await api.GET<Overview>(ENDPOINTS.ADMIN.OVERVIEW);
  return result.data;
}
