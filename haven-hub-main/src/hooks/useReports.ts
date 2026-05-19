import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

export function useOccupancyReport() {
  return useQuery({
    queryKey: ["reports", "occupancy"],
    queryFn: async () => {
      const { data } = await api.get("/reports/occupancy");
      return data;
    },
  });
}

export function usePaymentReport(from?: string, to?: string, status?: string) {
  return useQuery({
    queryKey: ["reports", "payment-summary", { from, to, status }],
    queryFn: async () => {
      const { data } = await api.get("/reports/payment-summary", {
        params: { from, to, status },
      });
      return data;
    },
  });
}

export function useMonthlyIncome() {
  return useQuery({
    queryKey: ["reports", "monthly-income"],
    queryFn: async () => {
      const { data } = await api.get("/reports/monthly-income");
      return data;
    },
  });
}
