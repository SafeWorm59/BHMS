import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

export function usePublicDashboardStats() {
  return useQuery({ queryKey: ["dashboard", "public-stats"], queryFn: async () => { const { data } = await api.get("/dashboard/public-stats"); return data; } });
}