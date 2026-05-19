import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import type { PaymentInput } from "@/lib/schemas";
import { toast } from "sonner";

const PAYMENTS_KEY = ["payments"];

export function usePayments(search?: string, status?: string, month?: string, tenantId?: string) {
  return useQuery({
    queryKey: [...PAYMENTS_KEY, { search, status, month, tenantId }],
    queryFn: async () => {
      const { data } = await api.get("/payments", { params: { search, status, month, tenant_id: tenantId } });
      return data;
    },
  });
}

export function useCreatePayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: PaymentInput) => { const { data } = await api.post("/payments", input); return data; },
    onSuccess: () => { qc.invalidateQueries({ queryKey: PAYMENTS_KEY }); toast.success("Payment recorded"); },
    onError: () => toast.error("Failed to record payment"),
  });
}

export function useMarkPaid() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => { const { data } = await api.post(`/payments/${id}/mark-paid`); return data; },
    onSuccess: () => { qc.invalidateQueries({ queryKey: PAYMENTS_KEY }); toast.success("Marked as paid"); },
    onError: () => toast.error("Failed to mark as paid"),
  });
}

export function useBulkGenerate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => { const { data } = await api.post("/payments/bulk-generate"); return data; },
    onSuccess: () => { qc.invalidateQueries({ queryKey: PAYMENTS_KEY }); toast.success("Invoices generated"); },
    onError: () => toast.error("Failed to generate invoices"),
  });
}

export function useTenantPayments() {
  return useQuery({
    queryKey: ["tenant-payments"],
    queryFn: async () => {
      const { data } = await api.get("/my/payments");
      return data;
    },
  });
}

export function useDeletePayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => { await api.delete(`/payments/${id}`); },
    onSuccess: () => { qc.invalidateQueries({ queryKey: PAYMENTS_KEY }); toast.success("Payment deleted"); },
    onError: () => toast.error("Failed to delete payment"),
  });
}
