import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import type { ProfileInput, PasswordInput } from "@/lib/schemas";
import { toast } from "sonner";

const PROFILE_KEY = ["settings", "profile"];

export function useProfile() {
  return useQuery({ queryKey: PROFILE_KEY, queryFn: async () => { const { data } = await api.get("/settings/profile"); return data; } });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: ProfileInput) => { const { data } = await api.post("/settings/profile", input); return data; },
    onSuccess: () => { qc.invalidateQueries({ queryKey: PROFILE_KEY }); toast.success("Profile updated"); },
    onError: () => toast.error("Failed to update profile"),
  });
}

export function useUpdatePassword() {
  return useMutation({
    mutationFn: async (input: PasswordInput) => { await api.post("/settings/password", input); },
    onSuccess: () => toast.success("Password updated"),
    onError: () => toast.error("Failed to update password"),
  });
}

export function useUpdatePreferences() {
  return useMutation({
    mutationFn: async (prefs: Record<string, boolean>) => { await api.post("/settings/preferences", prefs); },
    onSuccess: () => toast.success("Preferences saved"),
  });
}
