import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import type { TenantInput } from "@/lib/schemas";
import { toast } from "sonner";

export function useTenants(search?: string) {
  return useQuery({
    queryKey: ["tenants", { search }],
    queryFn: async () => {
      const { data } = await api.get("/tenants", { params: { search } });
      console.log("Tenants API response:", data);
      return data;
    },
  });
}

export function useCreateTenant() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: TenantInput) => {
      const { data } = await api.post("/tenants", input);
      return data;
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["tenants"] });
      if (data.password) {
        toast.success(`Tenant added. Password: ${data.password}`);
      } else {
        toast.success("Tenant added");
      }
    },
    onError: (error: any) => {
      const msg = error?.response?.data?.message || error?.message || "Failed to add tenant";
      toast.error(msg);
    },
  });
}

export function useUpdateTenant() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, formData }: { id: string; formData: FormData }) => {
      const { data } = await api.post(`/tenants/${id}?_method=PUT`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tenants"] });
      toast.success("Tenant updated");
    },
    onError: () => toast.error("Failed to update tenant"),
  });
}

export function useDeleteTenant() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/tenants/${id}`);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tenants"] });
      toast.success("Tenant removed");
    },
    onError: () => toast.error("Failed to remove tenant"),
  });
}
