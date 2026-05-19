import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api, { csrf } from "@/lib/api";
import type { LoginInput } from "@/lib/schemas";

const AUTH_KEY = ["auth", "user"];

async function fetchUser() {
  const { data } = await api.get("/user");
  return data;
}

async function loginUser(input: LoginInput) {
  await csrf();
  const { data } = await api.post("/login", input);
  return data;
}

async function logoutUser() {
  const { data } = await api.post("/logout");
  return data;
}

export function useUser() {
  return useQuery({
    queryKey: AUTH_KEY,
    queryFn: fetchUser,
    retry: false,
    staleTime: Infinity,
    select: (data) => {
      // Transform the response to include tenant data from profile.tenant
      if (data?.user?.profile?.tenant) {
        return {
          ...data,
          user: {
            ...data.user,
            tenant: data.user.profile.tenant,
          },
        };
      }
      return data;
    },
  });
}

export function useLogin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: loginUser,
    onSuccess: (data) => {
      // Immediately set auth data to avoid race conditions with navigation
      qc.setQueryData(AUTH_KEY, data);
    },
  });
}

export function useLogout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: logoutUser,
    onSuccess: () => {
      qc.setQueryData(AUTH_KEY, null);
      qc.invalidateQueries({ queryKey: AUTH_KEY });
    },
  });
}
