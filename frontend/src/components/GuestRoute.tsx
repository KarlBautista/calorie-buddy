import { Navigate } from "react-router-dom";
import { useAuthStore } from "../stores/authStore";
import { type ReactNode } from "react";

/** Redirects to dashboard if user is already logged in */
export default function GuestRoute({ children }: { children: ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}
