import { Navigate } from "react-router-dom";
import { useUser } from "@/hooks/useAuth";
import { Skeleton } from "@/components/ui/skeleton";

export function AuthGuard({ children, allowedRoles }: { children: React.ReactNode; allowedRoles?: string[] }) {
  const { data, isLoading } = useUser();

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="space-y-2">
          <Skeleton className="h-4 w-[200px]" />
          <Skeleton className="h-4 w-[150px]" />
        </div>
      </div>
    );
  }

  if (!data?.user) {
    return <Navigate to="/login" replace />;
  }

  // Handle unauthenticated/unknown roles - redirect to login
  const userRole = data.role ?? "Guest";

  if (allowedRoles && !allowedRoles.includes(userRole)) {
    // Staff gets redirected to their only page: Issues
    if (userRole === "Staff") {
      return <Navigate to="/issues" replace />;
    }
    // Everyone else goes home
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}
