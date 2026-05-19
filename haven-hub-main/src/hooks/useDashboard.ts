import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

export function useDashboardStats() {
  return useQuery({ queryKey: ["dashboard", "stats"], queryFn: async () => { const { data } = await api.get("/dashboard/stats"); return data; } });
}

export function useIncomeChart() {
  return useQuery({ queryKey: ["dashboard", "income-chart"], queryFn: async () => { const { data } = await api.get("/dashboard/income-chart"); return data; } });
}

export function useRecentActivity() {
  return useQuery({ queryKey: ["dashboard", "activity"], queryFn: async () => { const { data } = await api.get("/dashboard/activity"); return data; } });
}
