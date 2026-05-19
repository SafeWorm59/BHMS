import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { toast } from "sonner";

const NOTIFS_KEY = ["notifications"];

export function useNotifications(type?: string, unreadOnly?: boolean) {
  return useQuery({
    queryKey: [...NOTIFS_KEY, { type, unreadOnly }],
    queryFn: async () => { const { data } = await api.get("/notifications", { params: { type, unread_only: unreadOnly } }); return data; },
  });
}

export function useUnreadCount() {
  return useQuery({ queryKey: ["notifications", "unread-count"], queryFn: async () => { const { data } = await api.get("/notifications/unread-count"); return data.count as number; } });
}

export function useMarkRead() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: async (id: string) => { await api.post(`/notifications/${id}/read`); }, onSuccess: () => qc.invalidateQueries({ queryKey: NOTIFS_KEY }) });
}

export function useMarkAllRead() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: async () => { await api.post("/notifications/read-all"); }, onSuccess: () => { qc.invalidateQueries({ queryKey: NOTIFS_KEY }); toast.success("All marked as read"); } });
}

export function useDeleteNotification() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: async (id: string) => { await api.delete(`/notifications/${id}`); }, onSuccess: () => { qc.invalidateQueries({ queryKey: NOTIFS_KEY }); toast.success("Notification removed"); } });
}
