import { Navigate } from "react-router-dom";
import { useAuthStore } from "../stores/authStore";
import { type ReactNode } from "react";

/** Redirects to dashboard if user is already logged in */
export default function GuestRoute({ children }: { children: ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isHydrating = useAuthStore((s) => s.isHydrating);

  if (isHydrating) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#0f1f14" }}>
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-[#1f3827] border-t-[#10b981]" />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}
