import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import type { IssueInput, MessageInput } from "@/lib/schemas";
import { toast } from "sonner";

const ISSUES_KEY = ["issues"];

export function useIssues() {
  return useQuery({ queryKey: ISSUES_KEY, queryFn: async () => { const { data } = await api.get("/issues"); return data; } });
}

export function useCreateIssue() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: IssueInput) => {
      // For tenants, only send title and body - backend will auto-fill tenant_id and room_id
      const payload = { title: input.title, body: input.body };
      const { data } = await api.post("/issues", payload);
      return data;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ISSUES_KEY }); toast.success("Issue reported"); },
    onError: () => toast.error("Failed to report issue"),
  });
}

export function useUpdateIssue() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => { const { data } = await api.put(`/issues/${id}`, { status }); return data; },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ISSUES_KEY }); toast.success("Status updated"); },
    onError: () => toast.error("Failed to update status"),
  });
}

export function useTenantIssues() {
  return useQuery({
    queryKey: ["tenant-issues"],
    queryFn: async () => {
      const { data } = await api.get("/my/issues");
      return data;
    },
  });
}

export function useCreateMessage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: MessageInput) => { const { data } = await api.post(`/issues/${input.issue_id}/messages`, input); return data; },
    onSuccess: () => qc.invalidateQueries({ queryKey: ISSUES_KEY }),
    onError: () => toast.error("Failed to send message"),
  });
}
