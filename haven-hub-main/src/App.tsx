import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { RoleProvider } from "@/components/role-provider";
import { AuthGuard } from "@/components/auth-guard";
import Index from "./pages/Index.tsx";
import Rooms from "./pages/Rooms";
import Tenants from "./pages/Tenants";
import TenantDetail from "./pages/TenantDetail";

import Rent from "./pages/Rent";
import Issues from "./pages/Issues";
import Notifications from "./pages/Notifications";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import Login from "./pages/Login";
import MyPortal from "./pages/MyPortal";
import Explore from "./pages/Explore";
import NotFound from "./pages/NotFound.tsx";

import React from "react";

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean }> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error("[BHMS] Render error:", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-background">
          <div className="max-w-md rounded-2xl border border-destructive/20 bg-card p-8 text-center shadow-lg">
            <h1 className="text-xl font-bold text-destructive">Something went wrong</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              A runtime error occurred. Please refresh the page.
            </p>
            <button
              className="mt-6 rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
              onClick={() => window.location.reload()}
            >
              Refresh
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30000,
      retry: 1,
    },
  },
});

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <RoleProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/explore" element={<Explore />} />
              <Route
                path="/"
                element={
                  <AuthGuard allowedRoles={["Owner"]}>
                    <Index />
                  </AuthGuard>
                }
              />
              <Route
                path="/rooms"
                element={
                  <AuthGuard allowedRoles={["Owner"]}>
                    <Rooms />
                  </AuthGuard>
                }
              />
              <Route
                path="/tenants"
                element={
                  <AuthGuard allowedRoles={["Owner"]}>
                    <Tenants />
                  </AuthGuard>
                }
              />
              <Route
                path="/tenants/:tenantId"
                element={
                  <AuthGuard allowedRoles={["Owner"]}>
                    <TenantDetail />
                  </AuthGuard>
                }
              />

              <Route
                path="/rent"
                element={
                  <AuthGuard allowedRoles={["Owner"]}>
                    <Rent />
                  </AuthGuard>
                }
              />
              <Route
                path="/issues"
                element={
                  <AuthGuard allowedRoles={["Owner", "Staff", "Tenant"]}>
                    <Issues />
                  </AuthGuard>
                }
              />
              <Route
                path="/notifications"
                element={
                  <AuthGuard allowedRoles={["Owner", "Staff", "Tenant"]}>
                    <Notifications />
                  </AuthGuard>
                }
              />
              <Route
                path="/reports"
                element={
                  <AuthGuard allowedRoles={["Owner"]}>
                    <Reports />
                  </AuthGuard>
                }
              />
              <Route
                path="/settings"
                element={
                  <AuthGuard allowedRoles={["Owner", "Tenant"]}>
                    <Settings />
                  </AuthGuard>
                }
              />
              <Route
                path="/my"
                element={
                  <AuthGuard allowedRoles={["Tenant"]}>
                    <MyPortal />
                  </AuthGuard>
                }
              />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </RoleProvider>
    </ThemeProvider>
  </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
