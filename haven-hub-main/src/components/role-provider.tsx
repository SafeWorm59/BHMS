import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { useUser, useLogout } from "@/hooks/useAuth";

export type Role = "Owner" | "Staff" | "Tenant" | "Guest";

export type RoleProfile = {
  role: Role;
  name: string;
  email: string;
  initials: string;
  avatar_url?: string;
  tenantId?: string;
};

type RoleContextValue = {
  profile: RoleProfile | null;
  role: Role | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  logout: () => void;
};

const RoleContext = createContext<RoleContextValue | null>(null);

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function RoleProvider({ children }: { children: ReactNode }) {
  const { data, isLoading } = useUser();
  const logoutMutation = useLogout();

  const user = data?.user;
  const role = (data?.role as Role) || null;

  const profile: RoleProfile | null = user
    ? {
        role: role ?? "Guest",
        name: user.profile?.full_name || user.name || "User",
        email: user.profile?.email || user.email || "",
        initials: getInitials(user.profile?.full_name || user.name || "User"),
        avatar_url: user.profile?.avatar_url,
        tenantId: user.profile?.tenant?.id,
      }
    : null;

  const logout = () => {
    logoutMutation.mutate();
  };

  return (
    <RoleContext.Provider
      value={{
        profile,
        role,
        isLoading,
        isAuthenticated: !!user,
        logout,
      }}
    >
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  const ctx = useContext(RoleContext);
  if (!ctx) throw new Error("useRole must be used within RoleProvider");
  return ctx;
}

export const ALL_ROLES: Role[] = ["Owner", "Staff", "Tenant", "Guest"];

